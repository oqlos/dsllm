<?php
declare(strict_types=1);

/**
 * Read-only sample quotes using the shipped v22 pricebook, as used by the local editor.
 * Only trusted formulas from the release are evaluated. There is no client DSL execution,
 * warehouse write, reservation, payment or acceptance of a price submitted by a client.
 */
final class LegacyEstimate {
    private const MODES=[
        ['economy','Oszczędny','Standardowa realizacja',100,0],
        ['express','Ekspresowy','Pierwszeństwo w kolejce',118,0],
        ['premium','Rozszerzony','Dodatkowa kontrola i raport',126,5],
    ];

    private static function catalog():array {
        static $data;
        return $data??=json_decode(file_get_contents(APP_ROOT.'/resources/legacy/catalog.dsl.json'),true,32,JSON_THROW_ON_ERROR);
    }

    /** Do not send internal rates or formulas to consumers of the templates API. */
    public static function templates(array $allowed):array {
        $catalog=self::catalog();
        $items=[];
        foreach ($allowed as $id) {
            $template=$catalog['items'][$id]??fail(409,'Sprawdź katalog.');
            $row=array_intersect_key($template,array_flip(['id','title','category','summary','kind','steps','tags','fields']));
            foreach ($template['materials'] as $mid) {
                $row['materials'][]=array_diff_key($catalog['materials'][$mid],array_flip(['unit_minor','waste_pct','edge_minor']));
            }
            $items[]=$row;
        }
        return $items;
    }

    /** All billed amounts use integer arithmetic. */
    private static function up(int $n,int $divisor):int {
        return intdiv($n,$divisor)+($n%$divisor>0 ? 1 : 0);
    }

    /** Closed vocabulary for versioned, postfix expressions in catalog.dsl.json. */
    private static function calc(string|int $formula,array $env):int {
        $stack=[];
        foreach (explode(' ',(string)$formula) as $token) {
            if (preg_match('/^[0-9]+$/D',$token)) $stack[]=(int)$token;
            elseif (isset($env[$token])) $stack[]=$env[$token];
            elseif ($token==='dup' && $stack) $stack[]=$stack[count($stack)-1];
            elseif ($token==='if' && count($stack)>=3) {
                $no=array_pop($stack); $yes=array_pop($stack);
                $flag=array_pop($stack);
                $stack[]=$flag?$yes:$no;
            } else {
                if (count($stack)<2) fail(503,'Sprawdź formułę cennika.');
                $b=array_pop($stack); $a=array_pop($stack);
                $stack[]=match($token) {
                    '+'=>$a+$b,'-'=>$a-$b,'*'=>$a*$b,'>='=>(int)($a>=$b),'>'=> (int)($a>$b),
                    '<='=>(int)($a<=$b),'=='=>(int)($a===$b),'and'=>$a&$b,'or'=>$a|$b,
                    'ceil'=>self::up($a,$b),'floor'=>intdiv($a,$b)-($a%$b<0?1:0),
                    'min'=>min($a,$b),'max'=>max($a,$b),
                    default=>fail(503,'Nieznana operacja cennika.')
                };
            }
        }
        if (count($stack)!==1 || !is_int($stack[0])) fail(503,'Niespójna formuła cennika.');
        return $stack[0];
    }

    private static function format(string $template,array $env):string {
        return preg_replace_callback('/\{([a-z0-9_]+)\}/D',static fn(array $m)=>(string)($env[$m[1]]??fail(503,'Brak parametru cennika.')),$template);
    }

    private static function parameters(array $item,mixed $params):array {
        if (!is_array($params) || array_diff(array_keys($params),array_column($item['fields'],'key'))) {
            fail(422,'Wzór nie obsługuje podanego parametru.');
        }
        $out=[];
        foreach ($item['fields'] as $field) {
            $k=$field['key'];
            $value=array_key_exists($k,$params)?$params[$k]:$field['value'];
            if (!is_int($value) || $value<$field['min'] || $value>$field['max'] || ($value-$field['min'])%$field['step']!==0) {
                fail(422,$field['label'].' wymaga wartości od '.$field['min'].' do '.$field['max'].' '.$field['unit'].' z krokiem '.$field['step'].'.');
            }
            $out[$k]=$value;
        }
        return $out;
    }

    private static function parts(array $item,array $material,array &$env):array {
        $parts=[]; $area=0;
        foreach ($item['parts']??[] as [$label,$perSet,$a,$b]) {
            $qty=$env['qty']*self::calc($perSet,$env);
            if (!$qty) continue;
            $x=self::calc($a,$env); $y=self::calc($b,$env);
            [$length,$width]=$material['format'];
            if (!(($x<=$length && $y<=$width) || (!$material['directional'] && $y<=$length && $x<=$width))) {
                fail(422,'Formatka przekracza rozmiar płyty przy wybranym kierunku wzoru.');
            }
            $parts[]=['label'=>$label,'qty'=>$qty,'width'=>$x,'height'=>$y,'thickness'=>$material['thickness']];
            $area+=$qty*$x*$y;
        }
        $env['area']=$area;
        return $parts;
    }

    private static function rank(string $mode,array $row):array {
        return match($mode) {
            'economy'=>[$row['unit_minor'],$row['days'],-$row['quality']],
            'express'=>[$row['days'],$row['unit_minor'],-$row['quality']],
            'premium'=>[-$row['quality'],$row['unit_minor'],$row['days']]
        };
    }

    private static function variants(array $item,array $material,array $env):array {
        $service=self::calc($item['service'],$env);
        $usage=self::calc($item['usage'],$env);
        $costs=[
            ['Przygotowanie',$item['base_minor']],
            ['Usługa ('.$item['rate_unit'].')',self::up($service*$item['unit_minor'],1000)]
        ];
        foreach ($item['extras']??[] as [$label,$formula]) $costs[]=[$label,self::calc($formula,$env)];
        $warehouses=[];
        foreach (self::catalog()['warehouses'] as $row) {
            if (1000*$row['stock']<$usage) continue;
            $row['unit_minor']=self::up($row['pct']*$material['unit_minor'],100);
            $warehouses[]=$row;
        }
        if (!$warehouses) fail(409,'Brak dostępności tego wariantu w podanej ilości.');
        $offers=[]; $lines=[];
        foreach (self::MODES as [$mode,$title,$detail,$multiplier,$qualityBonus]) {
            $supplier=$warehouses[0];
            foreach ($warehouses as $row) {
                if (self::rank($mode,$row)<self::rank($mode,$supplier)) $supplier=$row;
            }
            $current=[...$costs,[$material['name'],self::up($usage*$supplier['unit_minor'],1000)]];
            $subtotal=0; $total=0;
            foreach ($current as [$label,$amount]) {
                if (!$amount) continue;
                $subtotal+=$amount;
                $gross=self::up($subtotal*$multiplier,100);
                if ($mode==='economy') $lines[]=['label'=>$label,'amount_minor'=>$gross-$total];
                $total=$gross;
            }
            if ($total<1 || $total>9999999999) fail(422,'Kwota poza zakresem zlecenia.');
            $days=match($mode) {
                'express'=>self::up($item['days'],2),'premium'=>$item['days']+1,default=>$item['days']
            };
            $offers[]=['id'=>$mode,'title'=>$title,'amount_minor'=>$total,'days'=>$days+$supplier['days'],
                'quality'=>min(100,$supplier['quality']+$qualityBonus),'warehouse'=>$supplier['warehouse'],'detail'=>$detail];
        }
        return [$offers,$lines,['quantity'=>$usage/1000,'unit'=>$material['unit']]];
    }

    public static function quote(array $allowed,array $input):array {
        if (array_diff(array_keys($input),['template_id','params','material'])) fail(422,'Nieznane pole wyceny.');
        $id=$input['template_id']??null;
        $catalog=self::catalog();
        if (!is_string($id) || !isset($catalog['items'][$id])) fail(422,'Wybierz wzór z katalogu.');
        if (!in_array($id,$allowed,true)) fail(403,'Firma wyłączyła ten wzór.');
        $item=$catalog['items'][$id];
        $params=self::parameters($item,array_key_exists('params',$input)?$input['params']:[]);
        $mid=$input['material']??$item['materials'][0];
        if (!in_array($mid,$item['materials'],true)) fail(422,'Wybrany wariant nie pasuje do tego wzoru.');
        $mat=$catalog['materials'][$mid];
        $env=array_replace($params,array_filter($mat,'is_int'));
        foreach ($item['variables']??[] as [$key,$formula]) $env[$key]=self::calc($formula,$env);
        foreach ($item['rules']??[] as [$check,$reason]) {
            if (!self::calc($check,$env)) fail(422,self::format($reason,$env));
        }
        $parts=self::parts($item,$mat,$env);
        [$offers,$lines,$usage]=self::variants($item,$mat,$env);
        $reference=[];
        foreach ($item['reference']??[] as $key=>$v) $reference[$key]=$key==='title'?$v:$env[$v];
        return ['template_id'=>$id,'title'=>$item['title'],'params'=>$params,'material'=>$mid,
            'currency'=>'PLN','demo'=>true,'stock_mode'=>'demo',
            'checks'=>array_map(static fn(string $note)=>self::format($note,$env),$item['notes']),
            'parts'=>$parts,'reference'=>(object)$reference,'consumption'=>$usage,'offers'=>$offers,'lines'=>$lines];
    }
}
