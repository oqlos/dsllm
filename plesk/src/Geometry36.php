<?php
declare(strict_types=1);

/**
 * Geometry36 compiles one constrained manufacturing profile to geometry.
 * The caller must take reference_mm from a measurement provided by a human.
 * File contents stay in memory. All programs and entity types are fixed here.
 */
final class Geometry36
{
    private const SAGITTA_MM = 0.05;

    private static function check(bool $valid, string $reason): void
    {
        if (!$valid) {
            throw new InvalidArgumentException($reason);
        }
    }

    private static function mm(mixed $v, float $min, float $max, string $key): float
    {
        self::check((is_int($v) || is_float($v)) && is_finite($v)
            && $v >= $min && $v <= $max && round($v, 3) === (float)$v,
            "Pole $key wymaga wartości od $min do $max mm z dokładnością do 0,001 mm.");
        return (float)$v;
    }

    public static function normalize(array $dsl): array
    {
        self::check(!array_diff(array_keys($dsl), [
            'type','units','width','height','thickness','reference_mm','material','holes',
        ]), 'Nieznane pole w opisie płyty.');
        self::check(($dsl['type'] ?? null) === 'plate' && ($dsl['units'] ?? null) === 'mm',
            'Obsługiwany profil to prostokątna płyta w milimetrach.');
        $w = self::mm($dsl['width'] ?? null, 10, 5000, 'width');
        $h = self::mm($dsl['height'] ?? null, 10, 5000, 'height');
        $t = self::mm($dsl['thickness'] ?? null, 0.5, 250, 'thickness');
        $ref = self::mm($dsl['reference_mm'] ?? null, 10, 5000, 'reference_mm');
        self::check($w === $ref, 'Szerokość płyty musi odpowiadać wskazanemu wymiarowi odniesienia.');
        $m = $dsl['material'] ?? null;
        self::check(is_string($m) && preg_match('~^[\p{L}\p{N} ._+/-]{1,64}$~uD', $m) === 1
            && preg_match('~[\p{L}\p{N}]~u', $m) === 1, 'Podaj krótką nazwę materiału lub kod katalogowy.');
        $holes = array_key_exists('holes', $dsl) ? $dsl['holes'] : [];
        self::check(is_array($holes) && array_is_list($holes) && count($holes) <= 8,
            'Można dodać do 8 otworów przelotowych.');
        $valid = [];
        foreach ($holes as $i => $hole) {
            $n = $i + 1;
            self::check(is_array($hole) && !array_diff(array_keys($hole), ['x','y','diameter']),
                "Nieprawidłowy otwór nr $n.");
            $x = self::mm($hole['x'] ?? null, 0, $w, "x ($n)");
            $y = self::mm($hole['y'] ?? null, 0, $h, "y ($n)");
            $d = self::mm($hole['diameter'] ?? null, 2, 200, "diameter ($n)");
            self::check(min($x, $w-$x, $y, $h-$y) + 1e-9 >= 1 + $d/2,
                "Otwór nr $n wymaga co najmniej 1 mm materiału do krawędzi.");
            foreach ($valid as $other) {
                self::check(hypot($x-$other['x'], $y-$other['y']) + 1e-9 >= 1 + ($d+$other['diameter'])/2,
                    "Otwór nr $n narusza odstęp 1 mm między otworami.");
            }
            $valid[] = ['x'=>$x, 'y'=>$y, 'diameter'=>$d];
        }
        return [
            'type'=>'plate', 'units'=>'mm', 'width'=>$w, 'height'=>$h, 'thickness'=>$t,
            'reference_mm'=>$ref, 'material'=>trim($m), 'holes'=>$valid,
        ];
    }

    /** Float strings are independent of locale. */
    private static function fmt(float $v): string
    {
        return rtrim(rtrim(sprintf('%.9F', $v), '0'), '.');
    }

    private static function segments(float $r): int
    {
        return max(32, 4 * (int)ceil(M_PI / (4 * acos(1 - self::SAGITTA_MM / $r))));
    }

    public static function build(array $dsl): array
    {
        $p = self::normalize($dsl);
        $w = $p['width'];
        $h = $p['height'];
        $t = $p['thickness'];
        $area = $w*$h;
        $cut = 2*($w+$h);
        $sagitta = 0;
        $meshArea = $area;
        foreach ($p['holes'] as $hole) {
            $r = $hole['diameter'] / 2;
            $count = self::segments($r);
            $area -= M_PI*$r*$r;
            $meshArea -= $count * $r*$r*sin(2*M_PI/$count)/2;
            $sagitta = max($sagitta, $r*(1-cos(M_PI/$count)));
            $cut += 2*M_PI*$r;
        }
        $bom = [
            'material'=>$p['material'], 'quantity'=>1, 'blank_mm'=>[$w,$h,$t],
            'blank_area_m2'=>round($w*$h/1e6,9), 'net_area_mm2'=>round($area,6),
            'volume_mm3'=>round($area*$t,6), 'cut_length_mm'=>round($cut,6),
            'through_holes'=>count($p['holes']),
        ];
        [$points,$triangles] = self::mesh($p);
        $volume = self::validate($points,$triangles,$meshArea*$t, count($p['holes']));
        [$stl,$obj] = self::surface($points,$triangles);
        $files = [
            'scad'=>self::scad($p), 'svg'=>self::svg($p), 'dxf'=>self::dxf($p),
            'stl'=>$stl, 'obj'=>$obj, 'glb'=>self::glb($points,$triangles,$p),
            'step'=>self::step($p),
        ];
        $validation = [
            'profile'=>'plate/v1', 'reference_matches_width'=>true, 'clearance_mm_min'=>1,
            'watertight'=>true, 'oriented'=>true, 'vertices'=>count($points),
            'triangles'=>count($triangles), 'mesh_volume_mm3'=>round($volume,6),
            'mesh_deviation_mm'=>round($sagitta,8),
            'production_approved'=>false, 'image_similarity_checked'=>false,
            'note'=>'Model poglądowy. Przed produkcją potwierdź wszystkie wymiary, otwory, materiał i tolerancje z wykonawcą.',
            'sha256'=>array_map(static fn(string $data):string=>hash('sha256',$data),$files),
        ];
        return ['dsl'=>$p,'bom'=>$bom,'validation'=>$validation,'files'=>$files];
    }

    private static function scad(array $p): string
    {
        $source = "// Plate in millimetres. Origin at the bottom left.\n";
        $source .= "width = ".self::fmt($p['width']).";\nheight = ".self::fmt($p['height']).";\n";
        $source .= "thickness = ".self::fmt($p['thickness']).";\n";
        $rows = [];
        foreach ($p['holes'] as $hole) {
            $rows[] = '  ['.implode(', ',array_map(self::fmt(...),$hole)).']';
        }
        $source .= "holes = [\n".implode(",\n",$rows)."\n]; // x, y, diameter\n";
        return $source . <<<'SCAD'
difference() {
  cube([width, height, thickness]);
  for (hole = holes) {
    translate([hole[0], hole[1], -0.01])
      cylinder(h=thickness+0.02, d=hole[2],
        $fn=max(32,4*ceil(45/acos(1-0.1/hole[2]))));
  }
}
SCAD;
    }

    private static function dxf(array $p): string
    {
        $w = self::fmt($p['width']);
        $h = self::fmt($p['height']);
        $s = "0\nSECTION\n2\nHEADER\n9\n\$ACADVER\n1\nAC1015\n9\n\$INSUNITS\n70\n4\n0\nENDSEC\n";
        $s .= "0\nSECTION\n2\nENTITIES\n0\nLWPOLYLINE\n100\nAcDbEntity\n8\nCUT\n100\nAcDbPolyline\n90\n4\n70\n1\n";
        foreach ([[0,0],[$w,0],[$w,$h],[0,$h]] as [$x,$y]) {
            $s .= "10\n$x\n20\n$y\n";
        }
        foreach ($p['holes'] as $hole) {
            $s .= "0\nCIRCLE\n100\nAcDbEntity\n8\nCUT\n100\nAcDbCircle\n10\n".self::fmt($hole['x']).
                  "\n20\n".self::fmt($hole['y'])."\n30\n0\n40\n".self::fmt($hole['diameter']/2)."\n";
        }
        return str_replace("\n","\r\n",$s."0\nENDSEC\n0\nEOF\n");
    }

    private static function svg(array $p): string
    {
        $w = self::fmt($p['width']);
        $h = self::fmt($p['height']);
        $path = "M0 0 H$w V$h H0 Z";
        foreach ($p['holes'] as $hole) {
            $r = self::fmt($hole['diameter']/2);
            $x0 = self::fmt($hole['x'] - $hole['diameter']/2);
            $x1 = self::fmt($hole['x'] + $hole['diameter']/2);
            $y = self::fmt($p['height']-$hole['y']);
            $path .= " M$x0 $y A$r $r 0 0 1 $x1 $y A$r $r 0 0 1 $x0 $y Z";
        }
        return '<svg xmlns="http://www.w3.org/2000/svg" width="'.$w.'mm" height="'.$h.'mm" viewBox="0 0 '.$w.' '.$h.'">'.
               '<title>Płyta '.$w.' × '.$h.' mm</title><path fill="#31816d" fill-rule="evenodd" d="'.$path.'"/></svg>';
    }

    /**
     * Triangulate the planar caps. Every ring has its own empty disk because
     * the circular cutouts are disjoint and strictly inside the rectangle.
     * Each ring edge therefore belongs to the Delaunay triangulation. On
     * insertion, break cocircular ties by replacing the current ring fan.
     */
    private static function caps(array $v, array $groups): array
    {
        $tri = [[0,1,2], [0,2,3]];
        for ($i=4; $i<count($v); ++$i) {
            [$x,$y] = $v[$i];
            $new = [];
            $boundary = [];
            foreach ($tri as [$a,$b,$c]) {
                $cut = $groups[$a] === $groups[$i] && $groups[$b] === $groups[$i] && $groups[$c] === $groups[$i];
                if (!$cut) {
                    $ax = $v[$a][0]-$x; $ay = $v[$a][1]-$y;
                    $bx = $v[$b][0]-$x; $by = $v[$b][1]-$y;
                    $cx = $v[$c][0]-$x; $cy = $v[$c][1]-$y;
                    $incircle = ($ax*$ax+$ay*$ay)*($bx*$cy-$cx*$by)
                        - ($bx*$bx+$by*$by)*($ax*$cy-$cx*$ay)
                        + ($cx*$cx+$cy*$cy)*($ax*$by-$bx*$ay);
                    $cut = $incircle > 0;
                }
                if (!$cut) {
                    $new[] = [$a,$b,$c];
                    continue;
                }
                foreach ([[$a,$b],[$b,$c],[$c,$a]] as [$s,$e]) {
                    $key = (min($s,$e)<<16) | max($s,$e);
                    if (isset($boundary[$key])) {
                        unset($boundary[$key]);
                    } else {
                        $boundary[$key] = [$s,$e];
                    }
                }
            }
            foreach ($boundary as [$s,$e]) {
                self::check(($v[$s][0]-$x)*($v[$e][1]-$y) > ($v[$s][1]-$y)*($v[$e][0]-$x),
                    'Nie można jednoznacznie ustalić kierunku trójkąta.');
                $new[] = [$s,$e,$i];
            }
            $tri = $new;
        }
        $cap = [];
        foreach ($tri as [$a,$b,$c]) {
            if ($groups[$a] === 0 || $groups[$a] !== $groups[$b] || $groups[$a] !== $groups[$c]) {
                $cap[] = [$a,$b,$c];
            }
        }
        return $cap;
    }

    private static function mesh(array $p): array
    {
        $w = $p['width'];
        $h = $p['height'];
        $xy = [[0,0],[$w,0],[$w,$h],[0,$h]];
        $rings = [[0,1,2,3]];
        $groups = [0,0,0,0];
        foreach ($p['holes'] as $k => $hole) {
            $r = $hole['diameter']/2;
            $n = self::segments($r);
            $ring = [];
            for ($i=0; $i<$n; ++$i) {
                $a = $i*2*M_PI/$n;
                $ring[] = count($xy);
                $xy[] = [$hole['x']+$r*cos($a), $hole['y']+$r*sin($a)];
                $groups[] = $k+1;
            }
            $rings[] = array_reverse($ring);
        }
        $points = [];
        foreach ([0,$p['thickness']] as $z) {
            foreach ($xy as [$x,$y]) $points[] = [$x,$y,$z];
        }
        $n = count($xy);
        $faces = [];
        foreach (self::caps($xy,$groups) as [$i,$j,$k]) {
            $faces[] = [$i,$k,$j];
            $faces[] = [$i+$n,$j+$n,$k+$n];
        }
        foreach ($rings as $ring) {
            foreach ($ring as $pos=>$i) {
                $j = $ring[($pos+1)%count($ring)];
                $faces[] = [$i,$j,$j+$n];
                $faces[] = [$i,$j+$n,$i+$n];
            }
        }
        return [$points,$faces];
    }

    private static function normal(array $a, array $b, array $c): array
    {
        $x = $b[0]-$a[0]; $y = $b[1]-$a[1]; $z = $b[2]-$a[2];
        $u = $c[0]-$a[0]; $v = $c[1]-$a[1]; $w = $c[2]-$a[2];
        return [$y*$w-$z*$v, $z*$u-$x*$w, $x*$v-$y*$u];
    }

    private static function validate(array $points, array $faces, float $expected, int $holes): float
    {
        $edges = [];
        $sixV = 0.0;
        foreach ($faces as [$i,$j,$k]) {
            foreach ([[$i,$j],[$j,$k],[$k,$i]] as [$s,$e]) {
                $id = ($s<<16)|$e;
                self::check(!isset($edges[$id]), 'Powtórzona skierowana krawędź.');
                $edges[$id] = true;
            }
            $a = $points[$i];
            [$x,$y,$z] = self::normal($a,$points[$j],$points[$k]);
            self::check($x*$x+$y*$y+$z*$z>1.0e-20, 'Zdegenerowany trójkąt.');
            $sixV += $x*$a[0]+$y*$a[1]+$z*$a[2];
        }
        foreach ($edges as $key=>$_) {
            self::check(isset($edges[(($key & 65535)<<16) | ($key>>16)]), 'Otwarta krawędź siatki.');
        }
        self::check(2*count($points)-count($edges)+2*count($faces) === 4-4*$holes,
            'Błędna topologia otworów.');
        self::check(abs($sixV/6-$expected) < 1e-7*max(1,$expected), 'Nieprawidłowa objętość siatki.');
        return $sixV/6;
    }

    private static function surface(array $points, array $faces): array
    {
        $stl = str_pad('Geometry36 plate, mm',80,"\0").pack('V',count($faces));
        $obj = "# Geometry36 plate, mm, Z up\no plate\n";
        foreach ($points as $p) {
            $obj .= "v ".implode(' ',array_map(self::fmt(...),$p))."\n";
        }
        foreach ($faces as [$i,$j,$k]) {
            $obj .= 'f '.($i+1).' '.($j+1).' '.($k+1)."\n";
            $a = $points[$i]; $b = $points[$j]; $c = $points[$k];
            [$x,$y,$z] = self::normal($a,$b,$c);
            $norm = sqrt($x*$x+$y*$y+$z*$z);
            $stl .= pack('g12v', $x/$norm, $y/$norm, $z/$norm, ...[...$a,...$b,...$c,0]);
        }
        return [$stl,$obj];
    }

    /** glTF 2.0 uses metres, Y up. Maintain handedness by rotating around X. */
    private static function glb(array $points, array $faces, array $p): string
    {
        $verts = $indexes = '';
        foreach ($points as [$x,$y,$z]) $verts .= pack('g3',$x/1000,$z/1000,-$y/1000);
        foreach ($faces as $f) $indexes .= pack('v3',...$f);
        $binary = $verts.$indexes;
        $meta = [
            'asset'=>['version'=>'2.0','generator'=>'Geometry36'],
            'scene'=>0, 'scenes'=>[['nodes'=>[0]]],
            'nodes'=>[['name'=>'plate','mesh'=>0]],
            'meshes'=>[['primitives'=>[['attributes'=>['POSITION'=>0],'indices'=>1,'mode'=>4]]]],
            'buffers'=>[['byteLength'=>strlen($binary)]],
            'bufferViews'=>[
                ['buffer'=>0,'byteLength'=>strlen($verts),'target'=>34962],
                ['buffer'=>0,'byteOffset'=>strlen($verts),'byteLength'=>strlen($indexes),'target'=>34963],
            ],
            'accessors'=>[
                ['bufferView'=>0,'componentType'=>5126,'count'=>count($points),'type'=>'VEC3',
                 'min'=>[0,0,-$p['height']/1000], 'max'=>[$p['width']/1000,$p['thickness']/1000,0]],
                ['bufferView'=>1,'componentType'=>5123,'count'=>count($faces)*3,'type'=>'SCALAR'],
            ],
        ];
        $json = json_encode($meta, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES);
        $json .= str_repeat(' ',(4-strlen($json)%4)%4);
        $binary .= str_repeat("\0",(4-strlen($binary)%4)%4);
        return 'glTF'.pack('V3',2,28+strlen($json)+strlen($binary),strlen($json)).'JSON'.$json.
            pack('V',strlen($binary))."BIN\0".$binary;
    }

    /**
     * AP214 advanced B-rep. Each hole is bounded by two half cylinders,
     * sharing their vertical edges and both planar caps' circular arcs.
     * Coordinates are in mm. No strings or object names come from a model.
     */
    private static function step(array $p): string
    {
        $lines = [];
        $put = static function(string $body) use (&$lines): string {
            $num = '#'.(count($lines)+1);
            $lines[] = $num.' = '.$body.';';
            return $num;
        };
        $num = static function(float $x): string {
            $s = self::fmt($x);
            return str_contains($s,'.') ? $s : $s.'.';
        };
        $coords = static fn(array $xyz): string=>'('.implode(',',array_map($num,$xyz)).')';
        $point = static fn(array $v): string=>$put("CARTESIAN_POINT('',".$coords($v).")");
        $dir = static fn(array $v): string=>$put("DIRECTION('',".$coords($v).")");
        $axes = static fn(string $at, array $z, array $x): string=>
            $put("AXIS2_PLACEMENT_3D('',".$at.','.$dir($z).','.$dir($x).')');
        $vertex = static fn(string $pt):string=>$put("VERTEX_POINT('',".$pt.')');
        $arc = static fn(string $v0,string $v1,string $curve):string=>
            $put("EDGE_CURVE('',".$v0.','.$v1.','.$curve.',.T.)');
        $line = static function(string $v0, string $v1, string $start, array $dirVector)
            use ($put,$dir,$arc): string {
                $u = $put("VECTOR('',".$dir($dirVector).',1.)');
                return $arc($v0,$v1,$put("LINE('',".$start.','.$u.')'));
        };
        $bound = static function(array $edges, bool $outer=true, bool $sense=true) use ($put):string {
            $loop = [];
            foreach ($edges as $e) {
                $reverse = $e[0] === '-';
                $loop[] = $put("ORIENTED_EDGE('',*,*,".ltrim($e,'-').','.($reverse?'.F.':'.T.').')');
            }
            $id = $put("EDGE_LOOP('',(".implode(',',$loop).'))');
            return $put(($outer?'FACE_OUTER_BOUND':'FACE_BOUND')."('',".$id.','.($sense?'.T.':'.F.').')');
        };
        $reverse = static fn(array $edges):array=>array_map(static fn($v)=>'-'.$v,array_reverse($edges));
        $face = static fn(array $b, string $surface, bool $sense=true):string=>
            $put("ADVANCED_FACE('',(".implode(',',$b).'),'.$surface.','.($sense?'.T.':'.F.').')');
        $plane = static fn(string $axis):string=>$put("PLANE('',".$axis.')');
        $app = $put("APPLICATION_CONTEXT('core data for automotive mechanical design processes')");
        $put("APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000,$app)");
        $pc = $put("PRODUCT_CONTEXT('',$app,'mechanical')");
        $product = $put("PRODUCT('plate','plate','',($pc))");
        $formation = $put("PRODUCT_DEFINITION_FORMATION('','',$product)");
        $dc = $put("PRODUCT_DEFINITION_CONTEXT('part definition',$app,'design')");
        $definition = $put("PRODUCT_DEFINITION('design','',$formation,$dc)");
        $shape = $put("PRODUCT_DEFINITION_SHAPE('','',$definition)");
        $length = $put('( LENGTH_UNIT() NAMED_UNIT(*) SI_UNIT(.MILLI.,.METRE.) )');
        $angle = $put('( NAMED_UNIT(*) PLANE_ANGLE_UNIT() SI_UNIT($,.RADIAN.) )');
        $solidAngle = $put('( NAMED_UNIT(*) SI_UNIT($,.STERADIAN.) SOLID_ANGLE_UNIT() )');
        $tol = $put("UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(1.E-07),$length,'distance_accuracy_value','')");
        $context = $put("( GEOMETRIC_REPRESENTATION_CONTEXT(3) GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT(($tol)) ".
            "GLOBAL_UNIT_ASSIGNED_CONTEXT(($length,$angle,$solidAngle)) REPRESENTATION_CONTEXT('plate','3D') )");

        $xAxis = [1,0,0];
        $up = [0,0,1];
        $w = $p['width'];
        $h = $p['height'];
        $t = $p['thickness'];
        $tangents = [[1,0,0],[0,1,0],[-1,0,0],[0,-1,0]];
        $faces = [];
        foreach ([[0,0],[$w,0],[$w,$h],[0,$h]] as $i=>[$x,$y]) {
            $b[$i] = $point([$x,$y,0]); $u[$i] = $point([$x,$y,$t]);
            $bv[$i] = $vertex($b[$i]); $uv[$i] = $vertex($u[$i]);
            $z[$i] = $line($bv[$i],$uv[$i],$b[$i],$up);
        }
        foreach ($tangents as $i=>$tangent) {
            $j = ($i+1)%4;
            $lo[$i] = $line($bv[$i],$bv[$j],$b[$i],$tangent);
            $hi[$i] = $line($uv[$i],$uv[$j],$u[$i],$tangent);
            $surf = $plane($axes($b[$i],[$tangent[1],-$tangent[0],0],$tangent));
            $faces[] = $face([$bound([$lo[$i],$z[$j],'-'.$hi[$i],'-'.$z[$i]])],$surf);
        }
        $bottom = [$bound($reverse($lo))];
        $top = [$bound($hi)];
        foreach ($p['holes'] as $hole) {
            $x = $hole['x']; $y = $hole['y']; $r = $hole['diameter']/2;
            $bAxis = $axes($point([$x,$y,0]),$up,$xAxis);
            $uAxis = $axes($point([$x,$y,$t]),$up,$xAxis);
            $surface = $put("CYLINDRICAL_SURFACE('',".$bAxis.','.$num($r).')');
            $bCircle = $put("CIRCLE('',".$bAxis.','.$num($r).')');
            $uCircle = $put("CIRCLE('',".$uAxis.','.$num($r).')');
            foreach ([$x+$r,$x-$r] as $i=>$px) {
                $at = $point([$px,$y,0]);
                $v0[$i] = $vertex($at);
                $v1[$i] = $vertex($point([$px,$y,$t]));
                $vertical[$i] = $line($v0[$i],$v1[$i],$at,$up);
            }
            for ($i=0; $i<2; ++$i) {
                $j = 1-$i;
                $circle0[$i] = $arc($v0[$i],$v0[$j],$bCircle);
                $circle1[$i] = $arc($v1[$i],$v1[$j],$uCircle);
                $wall = $bound([$circle0[$i],$vertical[$j],'-'.$circle1[$i],'-'.$vertical[$i]],true,false);
                $faces[] = $face([$wall],$surface,false);
            }
            $bottom[] = $bound($circle0,false);
            $top[] = $bound($reverse($circle1),false);
        }
        $faces[] = $face($bottom,$plane($axes($b[0],[0,0,-1],$xAxis)));
        $faces[] = $face($top,$plane($axes($u[0],$up,$xAxis)));
        $shell = $put("CLOSED_SHELL('',(".implode(',',$faces).'))');
        $solid = $put("MANIFOLD_SOLID_BREP('plate',$shell)");
        $origin = $axes($b[0],$up,$xAxis);
        $rep = $put("ADVANCED_BREP_SHAPE_REPRESENTATION('',($origin,$solid),$context)");
        $put("SHAPE_DEFINITION_REPRESENTATION($shape,$rep)");
        $put("PRODUCT_RELATED_PRODUCT_CATEGORY('part',".'$,('.$product.'))');
        return "ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('Geometry36'),'2;1');\n".
            "FILE_NAME('plate.step','2026-12-20T00:00:00',('DSLLM'),('DSLLM'),'Geometry36','P2.36','');\n".
            "FILE_SCHEMA(('AUTOMOTIVE_DESIGN'));\nENDSEC;\nDATA;\n".
            implode("\n",$lines)."\nENDSEC;\nEND-ISO-10303-21;\n";
    }
}
