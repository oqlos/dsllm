<?php
declare(strict_types=1);

/**
 * Offer readiness according to the pinned Policy DSL profile offer-studio.
 * It returns a description only: no publication, payment or stored approval.
 * tests/offer-studio.php compares every combination with the reference evaluator.
 */
final class OfferStudio
{
    /** Source of the rules: wellmanifest/policy-dsl, profiles/offer-studio/offer-studio.policy. */
    public const SOURCE=['commit'=>'40acee201df1e69a42f9130d198212cd65e08101',
        'policy_sha256'=>'75cf68be826c888f0f353370c1fec22eff14ac26c2008cc59c64de27d65d9905'];
    private const FACTS=['client_data_confirmed','staging_ready','capacity_confirmed'];
    private const FORBIDDEN=['COLLECT_PAYMENT','PUBLISH_OFFER'];

    private static function check(bool $ok, string $message): void
    {
        if (!$ok) fail(422,$message);
    }

    private static function keys(mixed $v, array $names): void
    {
        self::check(is_array($v) && count($v)===count($names) && !array_diff(array_keys($v),$names),'Sprawdź pola oceny oferty.');
    }

    private static function revision(mixed $v): void
    {
        self::check(is_string($v) && preg_match('/^sha256:[0-9a-f]{64}$/D',$v)===1,'Nieprawidłowa rewizja oferty.');
    }

    /** A fact that nobody has confirmed is null. A missing or unknown field is an error. */
    public static function decide(mixed $r): array
    {
        self::keys($r,['schema','offer_id','current_revision','approved_revision','facts']);
        self::check($r['schema']==='offer.studio/request/v1','Nieznany format oceny.');
        self::check(is_string($r['offer_id']) && preg_match('/^[a-z0-9][a-z0-9-]{0,63}$/D',$r['offer_id'])===1,'Nieprawidłowy numer oferty.');
        self::revision($r['current_revision']);
        if ($r['approved_revision']!==null) self::revision($r['approved_revision']);
        self::keys($r['facts'],self::FACTS);
        $facts=[];
        foreach (self::FACTS as $name) {
            $facts[$name]=$r['facts'][$name];
            self::check($facts[$name]===null || is_bool($facts[$name]),'Fakt to tak, nie lub brak informacji.');
        }
        $missing=array_keys($facts,null,true);
        $rejected=array_keys($facts,false,true);
        [$rule,$status,$need]=match(true) {
            $missing!==[]=>['OFFER-WAITING','WAITING_INPUT','CONFIRMED_INPUT'],
            $rejected!==[]=>['OFFER-BLOCKED','BLOCKED','BLOCKER_RESOLVED'],
            default=>['OFFER-READY','READY_FOR_HUMAN_REVIEW','HUMAN_REVIEW'],
        };
        [$approvalRule,$approval,$approvalNeed]=match($r['approved_revision']) {
            null=>['APPROVAL-NONE','NOT_APPROVED',['CUSTOMER_APPROVAL']],
            $r['current_revision']=>['APPROVAL-CURRENT','CURRENT',[]],
            default=>['APPROVAL-CHANGED','REAPPROVAL_REQUIRED',['CUSTOMER_REAPPROVAL']],
        };
        return [
            'schema'=>'offer.studio/decision/v1',
            'input'=>['offer_id'=>$r['offer_id'],'current_revision'=>$r['current_revision'],
                'approved_revision'=>$r['approved_revision'],'facts'=>$facts],
            'offer'=>['status'=>$status,'missing'=>$missing,'rejected'=>$rejected],
            'approval'=>['status'=>$approval],
            'policy'=>['document'=>'OFFER_STUDIO','version'=>1,'matched_rules'=>[$rule,$approvalRule],
                'required'=>[$need,...$approvalNeed],'forbidden'=>self::FORBIDDEN],
        ];
    }
}
