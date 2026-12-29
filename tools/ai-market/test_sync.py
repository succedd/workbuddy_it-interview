import unittest
import sync,publish,sqlite3,json
from unittest.mock import patch
NOW=sync.stamp('2026-12-29T02:00:00Z')
class Market(unittest.TestCase):
    def setUp(self):
        self.db=sqlite3.connect(':memory:')
        self.db.executescript("""create table source_run(source_id,ts,status);
          create table job(source_id,company_id,title,cities,recruit_type,first_seen,last_seen,closed_at,miss_count,apply_end);
          insert into source_run values('x','2026-12-29T02:00:00Z','ok');""")
    def row(self,title='大模型应用开发',loc='成都',closed=None,miss=0,end=None,first='2026-12-22T02:00:00Z',seen='2026-12-29T02:00:00Z'):
        self.db.execute('insert into job values (?,?,?,?,?,?,?,?,?,?)',('x',1,title,json.dumps([loc]),'social',first,seen,closed,miss,end))
    def result(self):
        a,r=sync.read_index(self.db,NOW)
        return sync.summary(a,r,NOW)
    def test_scoped(self):
        self.row();self.row();self.row('普通产品经理');self.row('Training sales');self.row('智能体开发','纽约')
        self.row('AI产品经理',end='2026-12-28');self.row('大模型推理',miss=1)
        self.row('多模态',closed='2026-12-29');self.row('机器学习',seen='2026-12-28T02:00:00Z')
        d=self.result()
        self.assertEqual(d['count'],1);self.assertEqual(d['roles'][0],1)
        self.assertNotIn('成都',json.dumps(d,ensure_ascii=False))
        self.assertEqual(d['series'][7],5)
    def test_rollover(self):
        self.row(first='2026-12-28T16:00:00Z',end='2026-12-29')
        self.row('AI 训练师',first='2026-12-14T16:00:00Z',end='2026-12-28')
        a,r=sync.read_index(self.db,NOW)
        d=sync.summary(a,r,NOW)
        self.assertEqual(d['count'],1);self.assertEqual(d['series'],[1]+[0]*13)
        self.assertEqual(sync.summary(a,r,NOW+86400)['count'],0)
    def test_delta(self):
        old={1:1,2:2};new={1:3,3:4}
        self.assertEqual(sync.reconcile(old,new),new)
        self.assertEqual(sync.reconcile(old,new),new)
    def test_fail_closed(self):
        self.row()
        with self.assertRaises(ValueError):sync.read_index(self.db,NOW+9*86400)
        with patch('sync.download',return_value=b'bad'),self.assertRaises(ValueError):
            sync.process(dict(asset='a',size=3,sha256='0'*64),NOW)
    def test_allowlist(self):
        d=sync.summary(NOW,{i:[0,999999,2,2,1,1] for i in range(100)},NOW)
        publish.validate(d,NOW)
        for patchdata in [dict(ads=['secret']),dict(count=100.0),dict(tags=['x']*12),dict(types=[0]*3)]:
            with self.assertRaises(ValueError):publish.validate(d|patchdata,NOW)
if __name__=='__main__':unittest.main()
