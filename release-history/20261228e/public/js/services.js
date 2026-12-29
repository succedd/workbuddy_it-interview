/* =========================================================================
 *  services.js  —  业务查询 / 题目增删改 / 版本 / 收藏历史 / 统计
 * ========================================================================= */
(function () {
  "use strict";
  const S = {};
  const db = DB.db;
  const qualityAnchor=/*PUBLIC_QUESTION_CACHE_FENCE_V2*/{"schema":"quality-v2","release":"20261228e","version":132,"at":1798363333183,"total":2290,"reviewedCount":2133,"baseC":1784712928499,"names":["s00","s01","s02","s03","s04","s05","s06","s07","s08"],"index":"2.18hiiwi.0;1.18hiiwi.0;2.18hiiwi.0;1.18hiiwi.0;1.18hiiwi.0;1.18hiiwi.0;1.18hiiwi.0;1.18hiiwi.0;2.18hiiwi.6;1.18hiiwi.6;1.18hiiwi.6;1.18hiiwi.6;1.18hiiwi.3;1.18hiiwi.3;1.18hiiwi.3;1.18hiiwi.3;1.18hiiwi.3;1.18hiiwi.2;1.18hiiwi.2;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.3;1.18hiiwi.3;1.18hiiwi.3;1.18hiiwi.3;1.18hiiwi.3;1.18hiiwi.0;1.18hiiwi.0;1.18hiiwi.0;1.18hiiwi.0;1.18hiiwi.0;3.18hiiwi.0;2.18hiiwi.0;4.18hiiwi.0;1.18hiiwi.0;1.18hiiwi.0;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.5;1.18hiiwi.5;1.18hiiwi.4;1.18hiiwi.4;1.18hiiwi.0;1.18hiiwi.0;2.18hiiwi.0;1.18hiiwi.8;1.18hiiwi.0;1.18hiiwi.2;1.18hiiwi.2;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.1;2.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.2;1.18hiiwi.2;1.18hiiwi.1;1.18hiiwi.2;1.18hiiwi.1;1.18hiiwi.2;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.2;1.18hiiwi.2;1.18hiiwi.2;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.1;1.18hiiwi.6;1.18hiiwi.2;1.18hiiwi.2;1.18hiiwi.7;1.18hiiwi.6;3.18hiiwi.6;1.18hiiwi.8;2.18hiiwi.6;1.18hiiwi.8;1.18hiiwi.6;1.18hiiwi.6;1.18hiiwi.6;2.y1i8p8.0;1.a6f6q0.0;4.ctvycv.0;2.zyzai6.0;1.zbrmmx.0;1.0.6;2.td6el9.6;3.juwrvm.3;1.vakusq.3;1.29c0so.3;1.90bal3.3;1.160gmes.3;1.ddwcdh.3;1.8d3an6.3;3.11irr7o.3;2.od4ndo.3;4.t7xw89.0;2.xd13be.0;1.4zv5yb.0;1.10icg3g.0;1.qjrtt5.0;1.vd1ogv.0;1.bexfh1.0;4.w95of7.0;2.di2s9r.0;1.tgybxl.0;1.1486g2s.0;1.fr1f0c.1;1.crsma0.1;1.g82ek9.1;1.hopaew.5;1.iny1wk.1;2.emmi4l.4;1.v6zarn.0;1.2zx5qs.0;2.cmfo5k.0;1.5q1tz9.4;1.hzur2n.0;2.28al6u.2;1.uafdgd.1;1.tyecwg.1;1.1akkxf.4;2.vb7ke0.2;1.uebmnj.2;1.14p94sg.1;1.2wq6p5.2;2.br9mu6.1;1.mkgtr6.2;1.2jk0uk.2;1.10le0mq.2;1.ti081g.2;1.fvjj6.2;1.12ctxhq.2;1.z6feuz.2;1.5vblv.2;4.jmubxe.1;1.2ymcbp.1;1.g7g9ph.3;1.11ri1vg.3;1.lr4ib7.3;1.9adrts.3;3.9aqbk3.6;1.zzx5po.6;1.rvi79f.4;1.2f1quj.8;1.prquxl.6;1.l343zr.5;1.12a3i67.8;1.rqfkbx.6;1.x6v34b.5;1.198a68b.0;1.198a68b.0;1.198a68b.3;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.198a68b.0;1.1b4eqxm.0;1.1cbbpxc.0;1.1cbvui0.0;1.1cdivyz.6;1.1cff2qe.1;1.1cfjra4.0;1.1cfobor.2;1.1cfqjtv.6;1.1cfse2a.0;1.1cfuiis.0;1.1cfw7cu.0;1.1cfxq6e.0;1.1cfzgke.0;1.1cg16yg.6;1.1eynu2f.6;1.1eynu2f.1;2.1eynu2f.5;2.1eynu2f.4;1.1eynu2f.6;1.1eynu2f.1;1.1eynu2f.1;1.1eynu2f.7;1.1go901h.4;1.1go903c.4;1.1go904q.6;1.1go906o.6;1.1go908f.6;1.1go90a3.6;1.1go90cn.6;1.1go90e6.3;1.1go90f4.3;2.1jc5u5z.3;1.1jc5u6a.3;1.1jc5u70.3;1.1jc5u7o.3;1.1jc5u82.3;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.7;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.6;1.1jov6qf.6;1.1jov6qf.6;1.1jov6qf.6;1.1jov6qf.6;1.1jov6qf.6;1.1jov6qf.6;1.1jov6qf.6;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1jov6qf.8;1.1kr2a3e.3;1.1kr2a3r.3;1.1kr2a45.3;1.1kr2a4k.3;1.1kr2a4v.3;1.1kr2a56.3;1.1l34p9v.0;1.1l34rfr.0;1.1l34rhk.0;1.1l34sye.0;1.1l34tvs.0;1.1l34twt.0;1.1l3uvdy.0;1.1l3uxnj.0;1.1l3uxrn.0;1.1l3uxt6.0;1.1l3uxu9.0;1.1l3uxvm.0;1.1mk2wit.2;1.1mk2zr5.2;1.1mk2zro.2;1.1mk2zsg.2;1.1mk31kw.2;1.1mk31ln.2;1.1mk3a1s.2;1.1mk3agf.2;1.1mk3dmf.2;1.1mk3hqj.2;1.1mk3iid.2;1.1mk3ij2.2;1.1mk3r7n.1;1.1mk3trv.1;1.1mk3vdr.1;1.1mk3xf4.1;1.1mk3yaf.1;1.1mk3z57.1;1.1mkp4go.4;1.1mkp63g.4;1.1mkp7jk.4;1.1mkp8xb.4;3.1mkpjtx.6;1.1mkpm9j.6;1.1mkpmaz.6;1.1mkpmc6.6;1.1mkpme8.6;1.1mkpmfv.6;2.1mkpv5a.1;1.1mkpwni.1;1.1mkpxgn.1;1.1mkpyb0.1;2.1mlbd73.1;1.1mlbe7k.1;1.1mlbfes.1;1.1mlbhc8.1;1.1mlbiae.1;1.1mlbibd.1;1.1mlbr9p.5;1.1mlbtzf.5;1.1mlbtzz.5;1.1mlbu0s.5;1.1mlbvbm.5;1.1mlbvck.5;1.1mln1b2.6;1.1mln36q.6;1.1mln45x.6;1.1mln47x.6;1.1mln4a4.6;1.1mln6ts.6;1.1mm9s74.2;1.1mm9sn5.2;1.1mm9vbk.2;1.1mm9w3g.2;1.1mm9x9u.2;1.1mm9xb8.2;1.1mmg92d.0;1.1mmg9px.0;1.1mmga8s.0;1.1mmgapt.0;1.1mmgbll.0;1.1mmgc5l.0;1.1mmlo1a.0;1.1mmly15.0;1.1mmm25x.0;1.1mmm4ma.0;1.1mmm4rs.0;1.1mmm4zf.0;1.1oxa5dd.4;1.1oxa6l5.4;1.1oxa7sr.5;1.1oxa8qs.3;1.1oxa9s4.6;1.1oxaaqk.6;1.1oxabor.5;1.1oxaphu.2;2.1oxat7i.3;1.1oxau2z.4;1.1oxavc3.3;1.1oxawiz.7;1.1oxaxg4.5;1.1oxb70w.3;1.1oxb8oa.7;1.1oxb9g2.5;1.1oxbaki.6;1.1oxbboq.6;1.1oxbcrp.2;1.1oxbe5k.5;1.1oxbg41.6;1.1oxbqed.3;1.1oxbrsw.3;1.1oxbsv9.3;1.1oxbuu4.8;1.1oxbw0l.7;1.1oxby96.8;1.1oxbypf.1;1.1oxcvfh.7;1.1oxcwrx.7;1.1oxcy9q.5;1.1oxczlj.3;1.1oxd0x1.6;1.1oxd268.4;1.1oxd3di.7;1.1oxd4av.7;1.1oxna5a.5;1.1oxnbk7.4;1.1oxncfg.8;2.1oxnekb.5;1.1oxnfup.8;1.1oxnhl1.4;1.1oxnj35.1;1.1s3rll0.1;1.1s3rm23.1;1.1s3rmkg.1;1.1s3rmlc.1;1.1s3rmmd.1;1.1s3rnij.1;1.1skvcfl.1;1.1skvcfl.1;1.1skvcfl.1;1.1skvcfl.1;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;2.1skvcfl.8;1.1skvcfl.8;1.1skvcfl.8;1.1skvcfl.8;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.6;1.1skvcfl.6;2.1skvcfl.6;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;2.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.5;1.1skvcfl.5;1.1skvcfl.5;1.1skvcfl.5;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.8;1.1skvcfl.8;1.1skvcfl.8;1.1skvcfl.8;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.2;1.1skvcfl.2;1.1skvcfl.2;1.1skvcfl.2;1.1skvcfl.2;1.1skvcfl.2;1.1skvcfl.2;2.1skvcfl.2;1.1skvcfl.2;2.1skvcfl.6;2.1skvcfl.6;1.1skvcfl.6;3.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.3;1.1skvcfl.3;1.1skvcfl.3;1.1skvcfl.3;1.1skvcfl.3;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.6;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.5;1.1skvcfl.5;1.1skvcfl.5;1.1skvcfl.5;1.1skvcfl.5;1.1skvcfl.8;1.1skvcfl.8;1.1skvcfl.8;1.1skvcfl.8;1.1skvcfl.8;1.1skvcfl.7;1.1skvcfl.7;1.1skvcfl.7;2.1skvcfl.7;1.1tatjjb.2;1.1tatkwh.2;1.1tatozv.2;1.1tatpj8.2;1.1tats0v.2;1.1tatsnr.2;1.1tattec.2;1.1tau462.2;1.1tau7j7.2;1.1tau7m5.2;1.1tauano.2;1.1tauc3l.2;1.1tauc5m.2;1.1tauc77.2;1.1tauh92.0;1.1tauiy1.0;1.1tauj5r.0;1.1taukks.0;1.1taul2w.0;1.1taul4t.0;1.1taul7c.0;1.1vdimcf.0;1.1vdimff.0;1.1vdimih.0;1.1vdimkr.0;1.1vdimmv.0;1.1vdimrv.0;1.1vdimwk.0;1.1vdo3eu.0;1.1vdo3i2.0;1.1vdo3n4.0;1.1vdo3sw.0;1.1vdo3wh.0;1.1vdo40b.0;1.1vdo45q.0;1.1vdsbkf.4;1.1vdsbmg.4;1.1vdsbne.4;1.1vdsbpe.4;1.1vdsbqw.4;1.1vdsbsk.4;1.1wtw9sn.1;1.1wtwa3r.1;1.1wtwalh.1;1.1wtwb02.1;1.1wtwb14.1;1.1wtwfp4.1;1.1wtwgdh.1;1.1wtwgh3.1;1.1wtwglc.1;1.1wtwgow.1;1.1wtwlr9.0;1.1wtwmo6.0;1.1wtwmsh.0;1.1wtwmws.0;1.1wtwn38.0;1.1wtwn69.0;1.1wtwsif.1;1.1wtwtcs.1;1.1wtwu37.1;1.1wtwu4u.1;1.1wuqe3i.7;1.1wuqe3i.5;1.1wuqe3i.7;1.1wuqe3i.8;1.1wuqe3i.7;1.1wuqe3i.7;1.1wuqe3i.7;1.1wuqe3i.7;1.1wuqe3i.7;2.1wuqe3i.7;1.1wuqe3i.7;1.1wuqe3i.7;1.1wuqe3i.8;1.1wuqe3i.7;1.1wuqe3i.7;1.1wuqe3i.6;1.1wuqe3i.6;1.1wuqe3i.4;1.1wuqe3i.6;1.1wuqe3i.6;1.1wuqe3i.7;1.1wuqe3i.6;1.1wuqe3i.7;3.1wuqe3i.8;1.1wuqe3i.3;1.1wuqe3i.7;1.1wuqe3i.7;1.1wuqe3i.8;1.1wuqe3i.8;1.1wuqe3i.5;1.1wuqe3i.4;2.1wuqe3i.8;1.1wuqe3i.7;1.1wuqe3i.8;1.1wuqe3i.5;2.1wuqe3i.4;1.1wuqe3i.4;2.1wuqe3i.7;1.1wuqe3i.3;1.1wuqe3i.4;1.1wuqe3i.4;1.1wuqe3i.4;1.1wuqe3i.8;1.1wuqe3i.5;2.1wuqe3i.8;1.1wuqe3i.7;1.1wuqe3i.5;1.1wuqe3i.5;1.1wuqe3i.6;1.1wuqe3i.4;1.1wuqe3i.3;2.1wuqe3i.8;2.1wuqe3i.5;2.1wuqe3i.4;1.1wuqe3i.8;2.1wuqe3i.8;1.1wuqe3i.5;2.1wuqe3i.6;2.1wuqe3i.6;1.1wuqe3i.3;1.1wuqe3i.5;1.1wuqe3i.4;2.1wuqe3i.4;2.1wuqe3i.5;1.1wuqe3i.8;1.1wuqe3i.7;1.1wuqe3i.6;1.1wuqe3i.2;1.1wuqe3i.2;1.1wuqe3i.0;1.1wuqe3i.1;1.1wuqe3i.2;1.1wuqe3i.0;1.1wuqe3i.1;1.1wuqe3i.2;1.1wuqe3i.1;1.1wuqe3i.1;1.1wuqe3i.1;1.1wuqe3i.0;1.1wuqe3i.1;1.1wuqe3i.0;1.1wuqe3i.2;1.1wuqe3i.1;1.1wuqe3i.2;1.1wuqe3i.0;1.1wuqe3i.0;1.1wuqe3i.2;1.1wuqe3i.0;1.1wuqe3i.7;1.1wuqe3i.3;1.1wuqe3i.4;1.1wuqe3i.8;1.1wuqe3i.7;1.1wuqe3i.5;1.1wuqe3i.5;1.1wuqe3i.8;1.1wuqe3i.6;1.1wuqe3i.4;1.1wuqe3i.7;1.1wuqe3i.7;2.1wuqe3i.7;1.1wuqe3i.8;1.1wuqe3i.7;1.1wuqe3i.8;1.1wuqe3i.4;1.1wuqe3i.6;1.1wuqe3i.1;1.1wuqe3i.8;1.1wuqe3i.4;1.1wuqe3i.7;1.1wuqe3i.8;1.1wuqe3i.8;1.1wuqe3i.5;1.1wuqe3i.1;1.1wuqe3i.7;1.1wuqe3i.7;1.1wuqe3i.6;1.1wuqe3i.7;1.1wuqe3i.4;1.1wuqe3i.7;1.1wuqe3i.6;3.1wuqe3i.0;1.1wuqe3i.0;1.1wuqe3i.0;1.1wuqe3i.2;1.1wuqe3i.2;3.1wuqe3i.0;1.1wuqe3i.2;1.1wuqe3i.2;1.1wuqe3i.2;1.1wuqe3i.3;1.1wuqe3i.3;1.1wuqe3i.3;1.1wuqe3i.3;1.1wuqe3i.3;1.1wuqe3i.2;1.1wuqe3i.0;1.1wuqe3i.3;1.1wuqe3i.3;2.1wuqe3i.8;1.1wuqe3i.4;1.1wuqe3i.5;1.1wuqe3i.5;1.1wuqe3i.6;1.1wuqe3i.8;1.1wuqe3i.4;1.1wuqe3i.3;1.1wuqe3i.5;1.1wuqe3i.7;1.1wuqe3i.8;1.1wuqe3i.8;2.1wuqe3i.8;1.1wuqe3i.5;2.1wuqe3i.2;1.1wuqe3i.2;1.1wuqe3i.2;1.1wuqe3i.1;1.1wuqe3i.1;1.1wuqe3i.1;1.1wuqe3i.2;2.1wuqe3i.2;2.1wuqe3i.2;1.1wuqe3i.2;1.1wuqe3i.2;1.1wuqe3i.2;1.1wuqe3i.2;1.1wuqe3i.1;1.1wuqe3i.2;1.1wuqe3i.2;1.1wuqe3i.1;1.1wuqe3i.1;1.1wuqe3i.1;1.1xl35nz.5;1.1xl3f0r.5;1.1xl3f2r.5;1.1xl3f49.5;1.1xl3f63.5;1.1xl3f8o.5;2.1xl3pq1.0;3.1xl3xxl.0;1.1xl43sx.0;1.1xl4d8c.0;1.1xl4dac.0;1.1xl4h9t.3;1.1xl4kj9.3;1.1xl4n0q.3;1.1xl4n24.3;1.1xl4sko.3;1.1xl4ykq.3;1.1xl4ymu.3;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;2.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.3;1.1y9o10w.3;1.1y9o10w.3;1.1y9o10w.4;1.1y9o10w.2;2.1y9o10w.2;1.1y9o10w.2;1.1y9o10w.6;1.1y9o10w.6;1.1y9o10w.2;1.1y9o10w.6;1.1y9o10w.2;2.1y9o10w.2;1.1y9o10w.2;2.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;1.1y9o10w.0;2.1y9o10w.1;1.1y9o10w.1;1.1y9o10w.1;1.1y9o10w.1;1.1y9o10w.1;1.1y9o10w.1;1.1y9o10w.1;1.1y9o10w.1;1.1y9o10w.6;1.1y9o10w.6;1.1y9o10w.1;1.1y9o10w.1;1.1y9o10w.1;1.1y9o10w.3;1.1y9o10w.3;1.1y9o10w.1;1.1y9o10w.3;1.1y9o10w.4;2.1z0rn9e.1;1.1z0ro4z.1;2.1z0rr1k.1;1.1z0rsfi.1;1.1z0rtld.1;2.1z0svnx.2;1.1z0svov.2;1.1z0swpj.2;1.1z0sxtc.2;2.1z0syow.2;1.1z0tbq1.2;1.1z0th0s.2;1.1z0th2i.2;1.1z0tp9e.2;1.1z0tq3l.2;1.1z0tv2z.2;1.1z0tv4e.2;1.1z9mzpy.5;1.1z9n7lb.5;1.1z9nfgk.5;1.1z9nnbg.5;1.1z9nncr.0;1.1z9nv7o.0;1.1z9nwre.0;1.1z9o4n2.0;1.1zb9uvd.8;1.1zb9vys.8;1.1zb9x0q.8;1.1zb9y2m.8;1.1zb9yry.8;1.1zb9zht.8;1.1zb9zuo.8;1.1zba087.8;1.1zba0ln.8;1.1zba0yw.8;1.1zba8v4.8;1.1zbags3.8;1.1zbaon7.8;1.1zbaq55.8;1.1zbat1g.8;1.1zbaugn.8;1.1zbaxsz.8;1.1zbb0v4.8;1.1zbb1wt.8;1.1zbb9s0.8;1.1zbbhnu.8;1.1zbbpjo.3;1.1zbbpvh.3;1.1zbethr.3;1.1zbevjh.3;1.1zbez8r.8;1.1zbf0aj.8;1.1zbf2md.7;1.1zbf4w0.7;1.1zbf7c5.8;1.1zbffbx.8;1.1zkudz9.2;1.1zkugbh.2;1.1zkuhrg.2;1.1zkuk0n.7;1.1zkumev.7;1.1zkunqv.7;1.1zkuoxv.7;1.1zkur68.7;1.1zkuswh.7;1.1zkuui5.7;1.1zkuwfb.7;1.1zkuxxm.7;1.1zkv3md.7;1.1zkv55y.7;1.1zkv6wn.7;1.1zkv7lh.7;1.1zkva6u.7;1.1zkvb09.7;1.1zkvfku.6;1.1zkvgj2.6;1.1zkvhnf.6;1.1zkvj0y.7;1.1zkvofe.7;1.1zkvqtv.7;1.1zkwj7a.6;1.1zkwlv0.6;1.1zkwpkr.6;1.1zkws5j.7;1.1zkwshg.7;1.1zkwsrp.7;1.1zkwt2a.3;1.1zkwufl.3;1.1zkwxjl.3;1.1zkwz4w.6;1.1zkx1ba.6;1.1zkx28r.6;1.1zkx2ac.4;1.1zkx5di.4;1.1zkx7q0.4;1.1zkxbdo.4;1.1zkxejr.4;1.1zkxjgd.4;1.1zkxn2s.5;1.1zkxoa4.5;1.1zkxrae.5;1.1zkxsk5.1;1.1zkxx37.1;1.1zkxywp.1;1.1zkysf2.5;1.1zkyufe.5;1.1zkyver.5;2.1zkz0ju.2;1.1zkz32e.2;1.1zkz4pv.6;1.1zkz6vp.6;1.1zkz8lk.6;1.1zkz8qo.6;1.1zkzamz.6;1.1zkze3y.6;1.1zkznec.6;1.1zkzptd.6;1.1zkzreg.6;1.1zkzutb.2;1.1zkzyrf.2;2.1zl04tx.5;1.1zl07sn.5;1.1zl09tz.5;1.1zl0au4.5;1.1zl0eom.5;1.1zl0ga2.5;1.210gy9d.5;1.210gzvv.5;1.210h1j5.5;1.210h1nf.5;1.210h3b9.5;1.210h3da.5;1.210h3f8.5;1.210h8kq.0;1.210ha7r.0;1.210hbul.0;1.210hc08.0;1.210hc2b.0;1.210hc4z.0;1.210hdtr.0;1.210hiti.1;1.210hkhk.1;1.210hm9g.1;1.210hnyz.1;1.210hpnt.1;1.210hpq5.1;1.210hpsi.1;1.23bhv5n.0;1.23bhv9h.0;1.23bhvdl.0;1.23bhvi6.0;1.23bhvm4.0;1.23bhvpe.0;1.23bhvt2.0;1.23bi60d.1;1.23bi645.1;1.23bi67n.1;1.23bi6av.1;1.23bi6da.1;1.23bi6g6.1;1.23bi6js.1;1.23bick7.0;1.23bicqd.0;1.23bicuj.0;1.23bicyc.0;1.23bid2u.0;1.23bid6a.0;1.23bidd0.0;1.24r783y.1;1.24r785s.1;1.24r787n.1;1.24r78a0.1;2.24r78gx.1;1.24r78jd.3;1.24r7at9.1;1.24r7axv.1;1.24r7b47.1;1.24r7bez.1;1.24r7bty.1;1.24r7c0x.1;1.24r7c73.1;1.24r7fcz.5;1.24r7fli.5;1.24r7fsi.5;2.24r7g46.5;1.24r7g80.5;1.24r7gdx.5;1.26q0g7n.1;1.26q0gav.1;1.26q0gd5.1;1.26q0gf2.1;1.26q0ghu.1;2.26q0gmc.1;1.26q0qg1.1;1.26q0qvl.1;1.26q0ray.1;1.26q0rke.1;1.26q0rqx.1;1.26q0s4s.1;1.26q0slk.1;1.26q10s3.1;1.26q110z.1;1.26q116t.1;3.26q11nj.1;1.26q11s3.1;2.290tit9.3;1.290tivd.3;1.290tiyd.3;2.290tj5s.3;1.290tj88.3;1.2913xyw.5;1.2913y0b.5;1.2913y1q.5;1.2913y3o.5;1.2913y8u.5;1.2913yai.5;1.2913yc0.5;1.2918olp.6;1.2918omr.6;1.2918oo3.6;1.2918orh.6;1.2918ost.6;1.2918ouy.6;1.2918owd.6;1.2dax856.2;1.2dax9tc.2;1.2daxbi7.2;1.2daxd88.2;1.2daxews.2;1.2daxezk.2;1.2daxsxp.0;1.2daxulb.0;1.2daxun0.0;1.2daxuoj.0;1.2daxupz.0;1.2daxus7.0;1.2daxwgf.0;1.2day9rs.2;1.2daybfn.2;1.2dayd3r.2;2.2dayesp.2;1.2dayevc.2;1.2eq6hh5.4;1.2eq6ior.4;1.2eq6k76.4;1.2eq6luw.4;1.2eq6mz2.4;1.2eq6oet.4;1.2eqdphl.3;1.2eqdq0r.3;1.2eqdqkw.3;1.2eqdqmq.3;1.2eqdr71.3;1.2eqdr98.3;1.2eqdsel.3;1.2eqrvao.0;1.2eqrvtr.0;1.2eqrwd2.0;1.2eqrwfi.0;2.2eqrxds.0;2.2lu2s1d.2;1.2lu2s6l.2;1.2lu2sel.2;1.2lu2sm8.2;1.2lu2stz.2;1.2lu3atd.3;1.2lu3b1z.3;1.2lu3b6i.3;1.2lu3bbc.3;1.2lu3bfk.3;1.2lu3bne.3;1.2lu3hv6.2;1.2lu3ih4.2;1.2lu3ivf.2;1.2lu3je7.2;1.2lu3jw0.2;1.2lu3kdh.2;1.2lvw2ud.6;1.2lvwb0q.6;1.2lvwiyq.6;1.2lvwqw6.1;1.2lvwqyv.1;1.2lvwr1i.1;2.2lvwr62.1;1.2lvws2f.5;1.2lvws5x.5;1.2lvws98.5;1.2lvwsbp.5;1.2lvwsdy.5;2.2lvx0g4.6;1.2lvx0jf.6;1.2lvx0lx.3;1.2lvx8kq.3;1.2lvxa48.5;1.2lvxbgc.5;1.2lvxbjf.2;1.2lvxcxv.2;1.2lvxef1.2;1.2lvxlb3.4;1.2lvxmqa.4;1.2lvxo6m.4;1.2lvxobz.4;1.2lvxpvg.2;1.2lvxrng.2;1.2lvxruj.6;1.2lvxtkt.7;1.2lvxtoo.7;1.2lvxv7j.3;1.2lvxwry.3;1.2lvxycc.7;1.2lvxzoz.7;1.2lvy12t.2;1.2lvy2eg.5;1.2lvy3pj.4;1.2lvy3s3.4;3.2lvy6vk.1;1.2lvy6xc.2;1.2lvy8cc.2;1.2lvy9ch.1;1.2lvy9dy.2;1.2lvybdt.2;1.2lvydjy.2;1.2lvyfmw.2;1.2lvyhon.2;1.2lvyjmq.2;1.2lvylmk.2;1.2lvyn5m.7;1.2lvyovl.7;1.2lvyqk4.2;1.2lvys7w.2;1.2lvyu19.2;1.2lvyvus.1;1.2lvyy26.1;1.2lvyzkp.1;1.2lvz1h8.1;1.2ly1fqy.2;1.2ly1paw.2;1.2ly1x8j.2;1.2ly1xsm.2;1.2ly25tk.6;1.2ly2dwy.3;1.2ly2ey0.0;1.2ly2n6i.0;1.2ly2xee.1;1.2ly35i8.1;1.2ly3dn3.1;1.2ly3dqu.1;1.2ly3du2.0;1.2ly3fbz.0;1.2ly3hd5.1;1.2ly3pk5.0;1.2ly3ro9.0;1.2ly3sda.0;1.2ly3t4a.1;1.2ly3vo8.2;1.2ly3y2y.2;1.2ly40eo.2;1.2ly42v5.1;1.2ly4448.1;1.2m1x6ar.2;1.2m1x6dp.2;1.2m1x6gu.1;1.2m1x6jc.1;1.2m1x6mw.4;1.2m1x6q0.3;1.2m1x6uy.2;1.2m1x6x4.2;1.2m1x6zn.1;1.2m1x73l.0;1.2m1x75t.0;1.2m1x77f.0;1.2m1x79t.0;1.2m1x7cs.0;4.2m1x7ni.0;1.2m1x7r2.0;1.2m1x7u1.0;1.2m1x7vo.0;1.2m1x7yx.0;1.2m1x82u.0;1.2m1x868.0;2.2m1x8b2.1;1.2m1x8d9.1;1.2m1x8f3.1;1.2m1x8hx.1;1.2m1x8l2.1;2.2m1x8on.1;1.2m1x8qt.2;2.2m1x8wy.3;1.2m1x91i.2;1.2m1x93i.5;1.2m9rgx4.1;1.2m9rgz3.1;2.2m9rh2s.1;1.2m9rh44.1;1.2m9rh5j.1;1.2m9rh70.1;1.2m9rh9a.1;1.2m9rhas.1;1.2m9rhds.1;1.2m9rhfg.1;1.2m9rhht.1;1.2m9rhki.1;1.2m9rhn7.1;1.2m9rhpd.1;1.2m9rhru.1;1.2me9kp7.1;1.2me9kru.1;2.2me9kxz.1;1.2me9l1g.1;1.2me9l4u.1;1.2me9l77.1;1.2me9la6.1;1.2me9ld6.1;1.2me9lfo.1;1.2me9lhj.1;1.2me9lk6.1;1.2me9lmp.1;1.2qtrjkn.6;1.2qtrl51.8;1.2qtrndq.8;1.2qtrpsc.7;1.2qtrqkh.7;1.2qtryow.6;1.2qts6p6.5;1.2qtsese.5;1.2qtsmt9.8;1.2qtsp57.3;1.2qtsq89.7;1.2qtsrka.5;1.2qtssw6.8;1.2t41zvl.3;1.2t420im.3;2.2t4211a.3;1.2t4219s.3;1.2t421kj.3;1.2t421us.3;1.2t48m9j.2;1.2t48mxy.2;1.2t48nd8.2;1.2t48nqk.2;1.2t48oaf.2;1.2t48ots.2;1.2t48pca.2;1.2t4d89x.0;1.2t4d8zq.0;1.2t4d99f.0;1.2t4d9kk.0;1.2t4d9yw.0;1.2t4da9d.0;1.2t4dakj.0;1.2t50keu.6;1.2t50mg6.3;1.2t50o4m.4;1.2t50p63.4;1.2t50s21.4;1.2t50ugw.7;1.2t50wiz.7;1.2t50xjm.8;1.2t50yve.7;1.2t5109y.4;1.2t511ir.7;1.2t512pe.7;1.2t51bww.5;1.2t51e24.8;1.2t7lvh8.7;1.2t7lwlq.7;1.2t7m4nx.6;1.2t7m62v.6;1.2t7m6uv.6;1.2t7m8x3.6;1.2t7mbhv.7;1.2t7mcr8.7;1.2t7md9b.4;1.2t7mfhk.5;1.2t7mhbl.8;1.2t7mi8x.8;1.2t7mj57.8;1.2t7mkew.6;1.2uh2d1y.1;1.2uh2d3k.1;1.2uh2d4w.1;1.2uh2d6i.1;1.2uh2d81.1;1.2uh2d9i.1;1.2uh2dbf.1;1.2uh2ne4.7;1.2uh2nhh.7;1.2uh2nk0.7;1.2uh2nmn.7;1.2uh2np5.7;1.2uh2nsu.3;1.2uh2nvc.8;1.2uh2xq8.3;1.2uh2xvf.8;1.2uh2y3p.3;1.2uh2ycl.7;1.2uh2yly.7;1.2uh2yun.8;1.2uh2z1m.8;1.2ynr0v1.7;1.2ynr0yi.7;1.2ynr11x.7;1.2ynr14i.7;1.2ynr17m.8;1.2ynr1by.8;1.2ynr1ff.8;1.2ynr1jy.6;1.2ynr1ny.6;1.2ynr1rw.6;1.2ynr1uv.4;1.2ynr1zk.4;1.2ynr22a.4;1.2ynr25l.4;1.2ynr29r.4;1.2ynr2cq.4;1.2ynr2kt.6;1.2ynr2or.6;1.2ynr2st.6;1.2ynr2vk.4;1.2ynr30s.4;1.2ynr33p.4;1.2ynr37c.4;1.2ynr3bg.6;1.2ynr3ej.6;1.2ynr3j4.6;1.2ynr3mr.6;1.2ynr3q3.7;1.2ynr3sb.7;1.2ynr3v2.7;1.2ynr3x4.7;1.2ynr403.5;1.2ynr42h.5;1.2ynr451.5;1.2ynr484.5;1.2ynr4bh.5;1.2ynr4fi.5;1.2ynr4i4.5;1.2ynr4kq.7;1.2ynr4q2.7;1.2ynr4sw.7;1.2ynr4ww.7;1.2ynr51h.8;1.2ynr55s.8;1.2ynr5ad.8;1.2ynr5dp.6;1.2ynr5he.6;1.2ynr5l3.6;1.2ynr5o0.8;1.2ynr5rj.8;1.2ynr5vm.7;1.2ynr5zd.7;1.2ynr64r.7;1.2ynr67w.7;1.2ynr6bn.7;1.2ynr6ei.7;1.2ynr6gd.7;1.2yquhw5.8;1.2yqui06.4;1.2yqui3q.6;1.2yqui6j.6;1.2yqui8l.8;1.2yquibm.6;1.2yquifh.7;1.2yqutq4.8;1.2yquty5.8;1.2yquu4t.7;1.2yquudq.6;1.2yquuje.5;2.2yquute.6;1.2yqv3mu.4;3.2yqv4wx.8;1.2yqv58l.6;1.2yqv63j.5;1.2yqv6ue.8;1.30k9bxb.4;1.30k9c4r.4;1.30k9caf.3;1.30k9cg1.4;1.30k9cl0.3;1.30k9cpc.3;1.30k9cuk.6;1.30ka3a6.6;1.30ka3g4.6;1.30ka3no.7;1.30ka3rr.7;1.30ka3x9.6;1.30ka437.4;1.30ka4de.6;1.30karqf.7;1.30kasar.7;1.30kaskf.8;1.30kasxs.5;1.30kat82.8;1.30katk2.6;1.30kattc.5;1.31xp2dj.8;1.31xp2o1.7;1.31xp2xx.7;1.31xp3a9.8;2.31xp3zz.7;1.31xp4fu.7;1.31xpqfy.7;1.31xpqz0.7;1.31xpr6s.7;1.31xpsb0.5;1.31xpunt.7;1.31xpuvy.5;1.31xpv84.5;1.31xqbhn.6;1.31xqc2w.6;2.31xqcu0.6;1.31xqddc.5;1.31xqdys.6;1.31xqek2.7;1.36g5w85.5;1.36g5wdz.5;1.36g5wio.5;1.36g5wph.5;1.36g5wuv.5;1.36g5x2l.5;1.36g5x8l.5;1.36g6k1v.3;1.36g6kh2.3;1.36g6kqh.3;1.36g6l2w.3;1.36g6lbh.3;2.36g6lu5.3;1.36g70mt.4;1.36g70u5.4;1.36g7161.4;1.36g71dz.4;1.36g71oe.4;1.36g722a.4;1.36g72eo.4;2.3dnjl56.3;1.3dnjl74.3;1.3dnjl8o.4;1.3dnjlb9.6;1.3dnjlcr.3;1.3dnjldz.5;1.3dnjlf9.5;1.3dnjlga.4;1.3dnjlht.4;1.3dnjlk2.4;1.3dnjlm5.7;1.3dnjlo0.8;2.3dnjlr4.5;2.3dnjlt4.3;1.3dnjltx.4;1.3dnjlvh.4;1.3dnjlx0.5;1.3dnjly3.5;1.3dnjlz7.4;1.3dnjm18.5;1.3dnjm2h.3;1.3dnjm44.8;1.3dnjm5n.4;1.3dnjm6v.5;1.3dnjm7p.5;1.3dnjm9a.8;1.3dnjmaf.8;1.3dnjmbm.5;1.3dnjmcz.5;1.3dnjmei.4;1.3dnjmgu.8;1.3dnjmie.4;1.3dnjml1.6;1.3dnjmnh.6;1.3dnjmp2.7;1.3dnjmro.7;1.3dnjmsv.7;1.3dnjmu1.7;1.3dnjmuz.7;1.3dnjmw1.7;1.3dnjmx8.7;1.3dnjmyf.8;1.3dnjn01.7;3.3dnjn43.7;1.3dnjn58.4;3.3dnjn8y.8;1.3g0e0z2.3;1.3g0e13y.3;1.3g0e189.3;1.3g0e1bx.6;1.3g0e1ln.6;1.3g0e1wu.8;1.3g0e260.3;1.3g0erdc.6;1.3g0erhu.5;1.3g0erne.7;1.3g0errl.4;1.3g0eruw.5;1.3g0ery0.8;1.3g0es2x.8;2.3g0fezy.8;1.3g0ff2n.8;1.3g0ff57.5;1.3g0ff95.8;1.3g0ffcs.8;1.3g0fff5.5;1.3gdjqsf.7;1.3gdjsid.7;1.3gdjtoy.7;1.3gdjts2.7;1.3gdjtwn.7;1.3gdjzmd.7;1.3gdjzof.7;1.3gdk0xi.7;1.3gdk2a9.7;1.3gdk3y9.7;1.3gdk5dy.7;1.3gdk5h5.7;1.3gdk638.7;1.3gdk7ck.7;1.3gdk7xg.7;1.3gdk80o.7;1.3gdk8jk.7;1.3gdk8lr.7;1.3ixwd8f.7;1.3ixwd9s.7;1.3ixwdb2.7;1.3ixwdcq.7;1.3ixwdex.7;1.3ixwdh7.7;1.3ixwdje.5;1.3ixwdl3.5;1.3ixwdn1.5;1.3ixwdp7.7;1.3ixwdrn.7;1.3ixwdt4.7;1.3ixwdv7.8;1.3ixwdwe.8;1.3ixwdxl.8;1.3ixwdys.7;1.3ixwe0p.7;1.3ixwe1x.7;1.3ixwe3j.5;1.3ixwe5o.5;1.3ixwe7b.5;2.3ixwebi.6;1.3ixwedp.6;1.3ixwefs.6;1.3ixwehk.6;1.3ixwejj.6;1.3ixweld.7;1.3ixwemz.7;1.3ixweom.7;1.3ixweqi.6;1.3ixwerx.6;1.3ixwet7.6;1.3ixweui.7;1.3ixwevv.7;1.3ixwexx.7;1.3ixwez9.7;1.3ixwf1c.7;1.3ixwf2y.7;2.3ljyjdr.5;1.3ljyjf9.7;1.3ljyjgy.6;1.3ljyjit.5;1.3ljyjjy.6;2.3ljyjno.8;1.3ljyjp2.5;5.3lk8zc1.6;2.3lk8zf4.2;1.3lk8zg9.2;2.3lk8ziy.5;2.3lk8zlp.6;1.3lk8zna.7;1.3lk8zok.4;1.3lk8zq0.4;1.3lk8zrg.7;1.3lk8zso.7;1.3lk8zu8.7;1.3lk8zvx.7;1.3lk8zxy.8;1.3lk8zz0.7;1.3lk9003.7;1.3lk901j.7;2.3lk903t.2;2.3lk9060.2;1.3lkvmta.0;1.3lkvmvq.2;1.3lkvmxu.0;1.3lkvn0f.7;1.3lkvn2n.2;1.3lkvn4o.1;1.3lkvn6f.1;1.3lkvn7y.1;1.3lkvn9l.1;1.3lkvnbs.1;1.3nae07a.6;1.3nae09t.6;1.3nae0bc.6;1.3nae0d8.6;2.3nae0gu.2;1.3nae0ic.2;1.3nae0jn.2;1.3nae0l5.2;1.3nae0mp.2;1.3nae0o3.2;1.3nae0pn.2;1.3nae0rr.7;1.3nae0tk.7;1.3nae0vd.7;1.3nae0wm.7;1.3nae0xn.7;1.3nae10c.7;1.3nae12o.7;3.3nae17y.7;1.3nae19q.8;1.3nae1b9.7;1.3nae1d8.7;1.3nae1ep.7;1.3nae1fu.7;1.3nae1go.7;1.3nae1hz.2;1.3nae1jv.2;1.3nae1lj.2;1.3nae1md.2;1.3nbcyml.3;2.3nbcyq7.3;1.3nbcyr4.3;1.3nbcysz.6;1.3nbcyuz.5;1.3nbcyw6.6;1.3nbcyxb.5;1.3nbcyys.6;1.3nbcz07.7;1.3nbcz1c.6;1.3nbcz2l.6;1.3nbcz3y.5;1.3nbcz55.5;1.3nbcz68.5;1.3nbcz7l.5;1.3nbcz8m.4;1.3nbcz9x.4;1.3nbczbh.4;1.3nbczdf.4;1.3nbczev.4;1.3nbczg8.4;1.3nbczh2.4;1.3nbczic.4;1.3nbczjj.7;1.3nbczks.7;1.3nbczmf.7;1.3nbcznt.2;1.3nbczpt.2;1.3nbczr1.2;1.3nbczrx.2;1.3nbcztd.2;4.3nbuehi.2;1.3nbuej9.6;1.3nbuel9.6;1.3nbuemu.2;1.3nbueoc.7;1.3nbueps.6;1.3nbuerl.6;1.3nbuetq.6;1.3nbuevl.6;1.3nbuex3.7;1.3nbuezs.7;1.3nbuf1k.7;1.3nbuf3p.7;1.3nbuf5k.6;1.3nbuf7q.6;1.3nbuf9p.6;1.3nbufbg.6;1.3nbufde.7;1.3nbufeo.7;1.3nbufg9.7;1.3nbufhr.7;1.3nbufj0.6;1.3nbufl0.6;1.3nbufna.6;1.3nbufpm.6;1.3nbufro.2;1.3nbufti.2;1.3nbufvn.2;2.3nedgg4.6;1.3nedgq1.6;1.3nedgti.6;1.3nedgwi.6;2.3nedh0s.2;1.3nedh2b.2;2.3nedh5u.6;1.3nedh80.6;1.3nedhar.6;1.3nedhc3.6;1.3nedhdm.7;1.3nedhg1.7;1.3nedhig.7;3.3nedhn2.7;1.3nedhnx.7;1.3nedhpu.7;1.3nedhr6.6;1.3nedht2.6;1.3nedhu3.6;2.3nedhwt.7;1.3nedhzi.7;1.3nedi1b.7;1.3nedi4h.7;2.3nedi86.3;1.3nedia8.3;1.3nedibf.3;1.3ptyuba.4;1.3ptyume.4;1.3ptyuy2.4;1.3ptyvcx.4;1.3ptyvob.4;1.3ptyw5u.4;1.3ptywkf.4;2.3pu00ui.5;1.3pu01bg.5;1.3pu01ms.5;1.3pu01vn.5;1.3pu0261.5;1.3pu02j0.5;1.3pu136c.5;1.3pu13hk.5;1.3pu13xl.5;1.3pu147l.5;1.3pu14lv.5;1.3pu14z4.5;1.3pu159u.5;1.3pvrdx8.4;1.3pvre27.4;1.3pvreb7.4;1.3pvrek4.4;1.3pvrerw.4;1.3pvrey1.4;1.3pvrf5h.4;1.3pvs89a.5;1.3pvs8hc.5;1.3pvs8oz.5;1.3pvs8xx.5;1.3pvs96v.5;1.3pvs9do.5;1.3pvs9l0.5;1.3pvsw40.5;1.3pvsxbp.5;1.3pvsy36.5;1.3pvszim.5;1.3pvt0ie.5;1.3pvt0sh.5;1.3pvt136.5;1.3rb6any.4;1.3rb6arz.4;1.3rb6avp.4;1.3rb6azi.4;1.3rb6b3t.4;1.3rb6b8f.4;1.3rb6be6.4;1.3rb71gw.5;1.3rb7232.5;1.3rb72ad.5;1.3rb72m5.5;1.3rb72u8.5;1.3rb7348.5;1.3rb73dh.5;1.3rb7ong.5;1.3rb7pc2.5;1.3rb7pny.5;1.3rb7qli.5;1.3rb7rhg.5;1.3rb7s7y.5;1.3rb7sgv.5;1.3sr2n7n.3;1.3sr2ncd.3;1.3sr2ngm.3;1.3sr2njr.3;1.3sr2nos.3;1.3sr2nr5.3;1.3sr2nu0.3;1.3sr355v.4;1.3sr36ea.4;1.3sr37r2.4;1.3sr37ys.4;1.3sr389z.4;1.3sr38jh.4;1.3sr38ti.4;1.3sr3wqk.4;1.3sr3xpq.4;1.3sr3yqm.4;1.3sr3zzq.4;1.3sr40q3.4;1.3sr4112.4;1.3sr41ax.4;1.3u6fmb6.5;1.3u6fme8.5;1.3u6fmi5.5;1.3u6fmmr.5;1.3u6fmp0.5;1.3u6fmrm.5;1.3u6fmwk.5;1.3u6gxkt.4;1.3u6gxpb.4;1.3u6gxta.4;1.3u6gxwy.4;1.3u6gxzg.4;1.3u6gy2h.4;1.3u6gy52.4;1.3u6hfy6.3;1.3u6hg87.3;1.3u6hggq.3;1.3u6hgo2.3;1.3u6hgsb.3;2.3u6hh1q.3;1.40k1pzo.4;1.40k1q93.4;1.40k1qgk.4;1.40k1qsu.4;1.40k1rc0.4;1.40k1rwj.4;1.40k1s6s.4;2.40k2zh4.4;1.40k305r.4;1.40k30n5.4;2.40k31ob.4;1.40k3206.4;1.40k42qa.5;1.40k43eg.5;1.40k445f.5;1.40k44qj.5;1.40k451y.5;1.40k45ei.5;1.40k45om.5;1.41bnyw2.5;1.41bnzp1.5;1.41bo0rq.5;1.41bo1eq.5;1.41bo1xc.5;1.41bo2ke.5;1.41bo32a.5;1.41bpapf.5;1.41bpbxz.5;1.41bpcvp.5;1.41bpdxy.5;1.41bpg54.5;2.41bphis.5;2.41bqpb7.6;1.41bqr7k.6;5.4t3g06u.2;1.4t49ms1.2;1.4x886qf.2;1.4zlt3m7.2;1.4zmfb21.2;1.511ukdn.2;1.52gkn78.2;1.52ikjpk.2;1.559mckf.4;1.559mcnv.4;1.559mcqk.4;1.559mcvi.4;1.559mcyu.4;1.559md3r.4;1.559md9h.4;1.559nqiy.4;1.559nqu0.4;1.559nraz.4;1.559nrpt.4;1.559nrz0.4;1.559ns5c.4;1.559nsi0.4;1.559oxjd.3;1.559oxsp.3;1.559oy4q.3;1.559oyg6.3;1.559oyqf.3;1.559oyvt.3;1.559oz8i.3;1.55e2dch.4;1.55e2dhe.4;1.55e2dke.4;2.55e2dru.4;1.55e2dug.4;1.55e2dy6.4;1.55e30bv.4;1.55e30uc.4;1.55e31us.4;1.55e32pt.4;1.55e3394.4;1.55e34fi.4;1.55e34wf.4;1.55e3tuf.3;1.55e3ulu.3;1.55e3v8b.3;1.55e3w5e.3;1.55e3x99.3;1.55e3ybf.3;1.55e3ywb.3;1.570pgnj.2;1.57aoz6f.3;1.57aozct.3;1.57aozi5.3;1.57aozpm.3;1.57aozuz.3;1.57aozzl.3;1.57ap05v.3;1.57aq0ix.3;1.57aq10f.3;1.57aq1mo.3;1.57aq20n.3;1.57aq2b3.3;1.57aq2sv.3;1.57aq3io.3;1.57ar4mw.3;1.57ar4uw.3;1.57ar53r.3;1.57ar5bs.3;1.57ar5h2.3;1.57ar5p7.3;1.57ar609.3;1.586ul1m.3;1.586um3o.3;1.586umnr.3;1.586umut.3;1.586un0c.3;1.586uneu.3;1.586unku.3;2.586vkev.5;1.586vlgv.5;1.586vlqv.5;1.586vmf8.5;1.586vmpz.5;1.586vnb4.5;1.586wggp.4;1.586wh9f.4;1.586whef.4;1.586wi8p.4;1.586wiry.4;1.586wiyg.4;1.586wj57.4;1.5azt54q.3;1.5azt681.3;1.5azt6s6.3;1.5azt7ii.3;1.5azt88u.3;1.5azt9a7.3;1.5azta9i.3;1.5azuc8d.3;1.5azudl9.3;1.5azuffo.3;1.5azufv4.3;1.5azuhfg.3;1.5azuib0.3;1.5azuj29.3;1.5azvx5l.3;1.5azvyfq.3;1.5azw0cj.3;1.5azw15i.3;1.5azw2dh.3;1.5azw3hk.3;1.5azw4qa.3;1.5b1jf89.4;1.5b1jfk1.4;1.5b1jg54.4;1.5b1jgc2.4;1.5b1jgp2.4;1.5b1jh3p.4;1.5b1jhg0.4;1.5b1knfc.5;1.5b1kny3.5;1.5b1kodh.5;1.5b1kovm.5;1.5b1kp6w.5;1.5b1kpga.5;1.5b1kq0d.5;1.5b1lwk0.4;1.5b1lwwr.4;1.5b1lxbq.4;1.5b1lxmq.4;1.5b1ly1l.4;1.5b1lyec.4;1.5b1lyu1.4;1.5ch2f8f.4;1.5ch2fkm.4;1.5ch2fpv.4;1.5ch2g0s.4;1.5ch2gcr.4;1.5ch2gt4.4;1.5ch2h49.4;1.5ch3bzq.5;1.5ch3ci2.5;1.5ch3d0x.5;1.5ch3dp3.5;2.5ch3eij.5;1.5ch3en9.5;1.5ch48hh.4;1.5ch49zf.4;1.5ch4b7y.4;1.5ch4be3.4;1.5ch4c41.4;1.5ch4df2.4;1.5ch4e4r.4;1.5eji410.4;1.5eji4l3.4;1.5eji572.4;1.5eji5sw.4;1.5eji6d0.4;1.5eji77a.4;1.5eji7qx.4;1.5ejjxp0.3;1.5ejjytz.3;1.5ejjzew.3;1.5ejjzv9.3;1.5ejk055.3;1.5ejk18q.3;1.5ejk1u4.3;1.5ejlnm0.5;1.5ejlnvj.5;1.5ejlo9v.5;1.5ejloo1.5;1.5ejlp3w.5;1.5ejlpoa.5;1.5ejlq0l.5;2.5fc70xp.4;1.5fc713n.4;1.5fc71e7.4;1.5fc71rs.4;1.5fc72cs.4;1.5fc72xc.4;1.5fc7zp8.4;1.5fc81s2.4;1.5fc81yt.4;1.5fc826a.4;1.5fc82uc.4;1.5fc83va.4;1.5fc85d6.4;1.5fc8ycm.5;1.5fc8z90.5;1.5fc8zvj.5;1.5fc906j.5;1.5fc90qh.5;1.5fc91pm.5;1.5fc92a4.5;2.5gr5wvj.6;2.5gr5xas.6;1.5gr5xgs.6;1.5gr5xqb.6;1.5gr5xya.6;1.5gr73fb.6;1.5gr75eg.6;1.5gr77kq.6;1.5gr79si.6;1.5gr7bnu.6;1.5gr7dsn.6;1.5gr7f7s.6;2.5gr8afc.6;3.5gr8cri.6;3.5v81ejh.5;1.5v81ejh.2;1.5v81ejh.1;1.5v81ejh.1;1.5v81ejh.1;1.5v81ejh.6;1.5v81ejh.1;2.5v81ejh.5;1.5v81ejh.5;1.5vcab1z.8;1.5vcab1z.8;1.5vcab1z.8;1.5vcab1z.8;1.5vcab1z.8;1.5vcab1z.7;1.5vcab1z.8;1.5vcab1z.8;1.5vcab1z.8;1.5vcab1z.8;2.5vcab1z.1;1.5vcab1z.3;1.5vcab1z.7;d.5x3gdky.5;2.5x3gdky.2","mask":{"17":{"title":"JavaScript 闭包为何能让两个计数器各自记住状态？"},"203":{"title":"大客户服务器重启、维修与内部资源平台（如 EVA）操作如何管控风险并汇总故障？"},"222":{"title":"为什么选择公有云售后技术支持岗位？"},"236":{"title":"客户提出的扩容数量远超估算，该怎么处理？"},"239":{"title":"技术岗位面试如何准备与表达？"},"265":{"title":"为什么框架不断变化，计算机基础仍值得长期学习？"},"274":{"title":"关系模型与 SQL 的声明式查询有哪些长期价值？"},"278":{"title":"运维【本质】Linux 为什么适合许多服务器工作负载？重新设计服务器操作系统时，哪些值得借鉴？"},"280":{"title":"运维【演化】为什么规模扩大时经常采用自动化、DevOps与云原生？人工运维的边界和选型依据是什么？"},"281":{"title":"网络【诞生】网络协议为何普遍采用分层与标准化？二者分别解决什么问题？"},"283":{"title":"网络【边界】HTTP/1.1、HTTP/2、HTTP/3分别解决哪些传输问题？队头阻塞有什么区别？"},"288":{"title":"前端框架【演化】SPA、SSR、SSG与微前端各解决哪些问题？它们如何兼容与取舍？"},"291":{"title":"后端框架【本质】REST架构风格和GraphQL分别解决什么问题？如何选型？"},"301":{"title":"分布式【诞生】什么时候需要分布式？与单体相比有哪些新的成本？"},"310":{"title":"大数据【本质】MapReduce、Spark、Flink 分别如何处理数据？怎样选型？"},"324":{"title":"移动端【演化】为何会发展跨平台框架？技术选择应看哪些长期因素？"},"359":{"title":"TCP 三次握手的过程及状态？握手报文能否携带数据？"},"401":{"title":"Java 双重检查锁单例为什么必须 volatile？如何正确发布懒加载实例？"},"430":{"title":"高级：高并发计数器与本地缓存如何选同步机制？如何验证正确性与性能？"},"468":{"title":"BERT 的 MLM/NSP：15% 是预测目标还是全部替换成 [MASK]？"},"521":{"title":"为什么在 WinForms/WPF 里用 .Result/.Wait() 可能让 async 方法死锁？Console/ASP.NET Core 有何区别，如何避免？"},"541":{"title":"TCP 长度前缀协议遇到半个消息头/两个消息同 read，怎样正确解码？"},"621":{"title":"混合检索与重排序的区别？RRF 和分数融合有什么边界？"},"641":{"title":"Java CAS 与 ABA：下面哪项描述正确？"},"645":{"title":"MySQL InnoDB：关于一致性读的版本可见性，哪项正确？"},"653":{"title":"DNS 解析与缓存：下列哪项正确？"},"715":{"title":"Angular 的双向数据绑定与变更检测：Zone.js 和 Zoneless 有何区别？"},"719":{"title":"npm 构建环境有 TypeScript，而生产环境只部署产物，依赖与版本如何配置？"},"790":{"title":"搜索系统的召回与排序：粗排、精排和重排怎样配合？"},"840":{"title":"Active Directory 域控制器、黄金票据与白银票据是什么安全风险？"},"857":{"title":"缓存命中与 fetch 未命中的异步完成时序不同，如何统一调用契约并避免竞态？"},"871":{"title":"Git 常用操作如何逐项辨析？","type":"简答题"},"872":{"title":"浏览器任务与微任务：逐项判断常见回调","type":"简答题"},"877":{"title":"Bash 特殊参数、默认值替换和命令替换，下列哪项正确？"},"895":{"title":"分布式锁选型：下列说法正确的是？"},"902":{"title":"InnoDB 的 B+树式索引为何适合范围扫描？页宽与主键宽度怎样影响成本？"},"910":{"title":"数据库写入成功、缓存失效失败或读副本延迟时，怎样恢复数据一致性？"},"913":{"title":"首次打开网页很慢，如何用关键路径时序区分网络、服务器与浏览器渲染？"},"947":{"title":"闭包与内存泄漏：反复进入页面后监听器持续增加怎么排查？"},"955":{"title":"JavaScript：let 的暂时性死区与 const 对象属性，下列哪项正确？"},"965":{"title":"已知二叉树中序和前序遍历，求后序遍历"},"974":{"title":"提示词设计：关于示例、推理与输出校验，哪个说法正确？"},"979":{"title":"Java早期设计解决了哪些跨平台和内存管理问题？"},"980":{"title":"JVM的核心抽象是什么？字节码与运行时如何支持可移植性和多语言？"},"1022":{"title":"WSGI 和 ASGI 有什么区别？Flask 在哪些场景适合迁移到原生 ASGI 框架？"},"1026":{"title":"Express 4/5 的错误处理中间件为何使用四个参数？async 路由异常分别如何传递？"},"1027":{"title":"Node.js 的 JavaScript 执行通常单线程，Express 服务怎样利用多核？cluster 有哪些坑？"},"1028":{"title":"Express 与 Fastify 的性能设计有何区别？什么时候值得迁移？"},"1040":{"title":"TypeScript 装饰器（Decorator）的原理是什么？为什么某些依赖注入框架需要反射元数据？"},"1053":{"title":"Vite 开发时用原生 ESM，为什么生产构建仍要打包？Rollup 与 Rolldown 如何演进？"},"1058":{"title":"Next.js 的 Middleware（Next.js 16 起称 Proxy）运行在哪？为什么不宜在这里做重业务逻辑？"},"1088":{"title":"行为面试：哪段回答最符合 STAR 的表达？"},"1095":{"title":"腾讯云 CLB 会话保持：下列哪项正确？"},"1101":{"title":"Spring Bean 三种初始化回调，通常哪种顺序正确？"},"1115":{"title":"Spring 事务传播：REQUIRED 和 REQUIRES_NEW 的区别"},"1131":{"title":"HTTP 缓存：下面哪项正确？"},"1133":{"title":"如何用Service Worker实现可靠离线及更快重复访问？与HTTP缓存有何边界？"},"1138":{"title":"systemd 的 enable 与 start：哪项正确？"},"1141":{"title":"为什么许多现代 Linux 发行版采用 systemd？相对 SysVinit 的改进与取舍是什么？"},"1150":{"title":"Kafka 顺序性与业务键，哪个说法正确？"},"1151":{"title":"Kafka消费者为何会重复消费？如何实现业务幂等并避免漏处理？"},"1153":{"title":"Kafka为何适合高吞吐日志流？顺序IO、页缓存和零拷贝如何配合？"},"1155":{"title":"Kafka 消费位移：哪种说法正确？"},"1157":{"title":"浏览器动画属性和渲染步骤，哪个说法正确？"},"1161":{"title":"Cookie 与 Web Storage 区别，哪个说法正确？"},"1173":{"title":"Vue 3：关于 ref 与 reactive 的用法，下列哪项正确？"},"1180":{"title":"大模型推理 KV Cache 与显存占用，哪个描述合理？"},"1186":{"title":"行为面试：如何表达真实、可改进的短板？"},"1246":{"title":"MyBatis 与 JPA/Hibernate、Spring 事务集成，哪个说法正确？"},"1333":{"title":"TCP 为什么用三次握手建立连接？为什么正常关闭常见四次报文交互？"},"1405":{"title":"原始 BERT 与 GPT 的编码/训练目标有何区别？自回归训练为何需要因果掩码？"},"1412":{"title":"MongoDB 与关系数据库：下列哪项正确？"},"1419":{"title":"CSS 盒模型：下列哪项正确？"},"1426":{"title":"Java == 和 equals()：下列哪种说法准确？"},"1497":{"title":"Vite 插件机制与 Rollup/Rolldown 插件是什么关系？生产构建为什么仍需要打包器？"},"1574":{"title":"订单分析数仓：用星型还是雪花模型，如何保证聚合不重复？"},"1580":{"title":"两部门报表口径不一致，怎样用数据治理与血缘查证并建立质量闭环？"},"1582":{"title":"对象池（Object Pool）在游戏里解决什么问题？请描述特效或棋子对象池的实现思路。"},"1591":{"title":"用 Solidity 写一个教学版 Ownable 权限状态示例，并说明重入边界。"},"1649":{"title":"授权内网安全评估中，怎样以最小权限识别关键资产并核验防护？"},"1667":{"title":"AMM与订单簿为何不同？无常损失是什么（并非协议的目的）？"},"1708":{"title":"LL-HLS、HTTP-FLV、WebRTC观看直播：如何比较实际延迟和选型？"},"1711":{"title":"跨iOS/Android/Windows音视频SDK如何划分共享内核与平台适配层？"},"1713":{"title":"连麦媒体架构中端侧合成、SFU选择性转发与MCU集中混合有何区别？"},"1729":{"title":"预言机价格异常与短时流动性风险：TWAP、多源聚合和熔断如何防护？"},"1893":{"title":"流式大模型 JSON 只输出了一半就中断，如何验证、重试与交付？"},"2055":{"title":"Babel转译后旧浏览器仍缺少Promise/includes怎么办？Babel 7与Babel 8的polyfill配置有何区别？"},"2077":{"title":"云上出口网关加速已配置白名单，仍无法访问特定外部服务，如何合规排查？"},"2104":{"title":"npm 组件库为何需要 peerDependencies？如何验证与宿主版本兼容？"},"2105":{"title":"npm semver 与 lockfile，哪个说法正确？"},"2113":{"title":"JMeter 线程数与 Ramp-Up：下面哪项正确？"},"2142":{"title":"出现 unrecognized selector sent to instance 崩溃时，如何理解消息转发并安全修复？"},"2147":{"title":"文件上传在什么条件下可能形成远程代码执行风险？如何设计防御并无害验证？"},"2148":{"title":"为什么文件名黑名单不可靠？如何以规范化、允许列表和存储隔离控制风险？"},"2149":{"title":"为什么只校验 Content-Type 或文件签名不足以保证上传安全？如何提高格式校验可靠性？"},"2152":{"title":"文件上传在校验与发布之间为什么容易出现竞态？如何设计安全状态机？"},"2175":{"title":"SAST 与 DAST 的核心区别、适用范围和覆盖局限是什么？为何需要组合？"},"2176":{"title":"动态应用安全测试（DAST）的边界，哪项正确？"},"2177":{"title":"如何为真实生产 Web 系统规划安全评估，并在隔离环境进行动态验证以避免事故？"},"2183":{"title":"YARN 调度职责，以下哪项正确？"},"2191":{"title":"ESLint flat config 中 ignores 的区别，哪个说法正确？"},"2193":{"title":"编程题：写ESLint flat config：JavaScript项目启用recommended，测试文件仅放宽指定规则并保留no-undef，所有dist目录全局忽略。"},"2197":{"title":"FinOps：以下哪项主要属于费率优化？"},"2205":{"title":"Android Service 启动与绑定的生命周期，哪个说法正确？"},"2214":{"title":"DPO 偏好对齐方法，哪项描述符合原论文？"},"2218":{"title":"NTLM 凭据泄露为何可能造成 Pass-the-Hash 风险？蓝队如何防御？"},"2219":{"title":"Kerberos 黄金票据与白银票据的信任边界是什么？如何检测和防护？"},"2220":{"title":"防火墙已做网段隔离，为何仍需识别异常协议隧道？蓝队如何治理？"},"2223":{"title":"Windows 远程服务工具的安全与防守边界，哪项准确？"},"2227":{"title":"Appium/WebDriver 等待机制，哪个说法正确？"},"2230":{"title":"Appium 1 升级到 Appium 2：下列哪项正确？"},"2234":{"title":"Yarn PnP workspace 里找不到 tsc，合理做法是什么？"},"2241":{"title":"MapReduce Combiner，哪个关于语义的说法正确？"},"2247":{"title":"无符号或疑似受保护的 Windows EXE 如何做安全、合规的静态分析？"},"2248":{"title":"反汇编器与反编译器，哪个说法正确？"},"2260":{"title":"二维游戏里移动的圆形为什么会跨过一条细障碍线？什么是连续碰撞检测（CCD）？"},"2272":{"title":"敏捷团队使用 Velocity 预测容量，哪项正确？"},"2286":{"title":"片元着色器重复采样 16 次导致移动端帧率下降，如何在明确画质约束下优化？"},"2291":{"title":"一份故障复盘同时给值班同学和负责人看，怎样兼顾快速行动与深度归因而不写成流水账？"}},"oldSeed":{"636a3005589be420a2f87469311f50cb21f584b5162165fffcb769fb0d78b917":{"id":2,"title":"String、StringBuffer、StringBuilder 有什么区别？","type":"简答题"},"321db7e925577abc0bd8c6ca7a0b6e6b3cbb9041531425fe2e24408af843e499":{"id":3,"title":"Java 集合框架中 ArrayList 与 LinkedList 的区别？","type":"简答题"},"8ae21026f5b45b246ed67de43110ff7537e2bc5757bc81116ce3601203ef7189":{"id":5,"title":"volatile 关键字的作用是什么？它能保证原子性吗？","type":"简答题"},"2505da690e4b4825f03bee49e24e5bb4b7c3f33a1396a5ec56f91ed94eeabc2e":{"id":6,"title":"synchronized 与 ReentrantLock 的区别？","type":"简答题"},"bec7fd7357679c7cf9daabb66dbec21f633b318d0cb4d86f2095c3561d7e8bcf":{"id":7,"title":"Java 反射是什么？有哪些应用场景与风险？","type":"简答题"},"9ccd32d95e538907cb00d24ce062d749122d1ab1b9aacc35bee968f9d458ac00":{"id":8,"title":"讲讲 Java 的四种引用类型及其用途。","type":"简答题"},"78da665ac5a6a173723b7743e6b740d680ebbf9996cd5e4e7af78ee55d43b8e8":{"id":9,"title":"什么是 Java 内存模型（JMM）？happens-before 原则是什么？","type":"简答题"},"09c15fcae1bad968f6cac87dadb96701182fe53f8d23128064bf6e128f788229":{"id":10,"title":"设计一个线程安全的单例（双重检查锁）。","type":"编程题"},"e3233803297b26231ea5e652f6158017def57dd3d016bc794ede1a2fcc44b5d9":{"id":12,"title":"解释 Python 的 GIL 是什么，对多线程有什么影响？","type":"简答题"},"37a9b758e1c58ca9026ece10f16a111a3c240bcb6c5b613cd0b8de104dfb08cb":{"id":13,"title":"Python 装饰器原理与示例。","type":"编程题"},"3dc79334461e1b63df565c341b495ef7b337f88709b065a99537df56ad0ff9de":{"id":14,"title":"Python 中深拷贝与浅拷贝的区别？","type":"简答题"},"00d0995ae76736d60643fa0937ca211d0b6fca423e3a77c460f291338eb90ff1":{"id":15,"title":"解释 Python 的迭代器与生成器。","type":"简答题"},"18d0abf0ace30a51554de2c4ef621f34537015a60db9de00537be3525cd1c957":{"id":16,"title":"var、let、const 的区别？","type":"简答题"},"e610ff2dc684e03877bf39ceac747a820d879fe1deb3b2b7eef38cd29571af6a":{"id":17,"title":"JavaScript 闭包为何能让两个计数器各自记住状态？","type":"简答题"},"01583195075fc6cdb4c67eab5f6b9c0b68b839dc3eb76217d51703b3fa804063":{"id":18,"title":"事件冒泡与事件委托是什么？","type":"简答题"},"1a5aa6273ca6e103a9af8e6184d925bb51d537048173f99596a39abcd3b81efc":{"id":19,"title":"Promise 与 async/await 的区别与联系？","type":"简答题"},"bc23eaa046f5ec457f81fb9a51ef0b6f4484fd0bee32970635557dbb39a0dad2":{"id":20,"title":"什么是防抖（debounce）和节流（throttle）？","type":"编程题"},"1dd865b4a429ad1f3409f520e45d1f3a4ab28f2fbc41348ae0b972de65508e6e":{"id":21,"title":"CSS 盒模型与 BFC 是什么？","type":"简答题"},"e9a7307513439d7dba661ecc95157ac57e13d47f721aa10d5fd00376795c3ad0":{"id":22,"title":"Flex 布局常用属性与两端对齐怎么写？","type":"简答题"},"b79aa274a619d1f811682ed6dd50fb8cb7ecdc868b9e51f4e490aea4ade74a75":{"id":23,"title":"浏览器从输入 URL 到页面展示发生了什么？","type":"简答题"},"45980810056cec5b1973e5e6d7b960198d4bb0cef15b0bdcf056b720a571f26e":{"id":24,"title":"什么是跨域？如何解决？","type":"简答题"},"01c428564a7d19d44c657946fa7d8bdef7b315d0ec0d9efb12797bbf69315e71":{"id":25,"title":"localStorage、sessionStorage、cookie 的区别？","type":"简答题"},"c34976a8e4b0079a0a3a619e3c58d521a55008af55a117dfe7b581dd87abc2a5":{"id":26,"title":"Vue3 的响应式原理是什么？与 Vue2 有何不同？","type":"简答题"},"fe037b544cca156df1dd071159d08aab6eb4cadcdba8e47ef8a9c885bd18e779":{"id":27,"title":"Vue 中 key 的作用是什么？为什么列表要用 key？","type":"简答题"},"18402fa5246cda68aff21e101955efd65d2f321e6617b7e5bcd3ad4d0f8dd7e1":{"id":28,"title":"React 中 useEffect 的依赖数组怎么用？","type":"简答题"},"cfebfbd2c24562f7a975349eb87171a5150d5be2ac2be97e96fa4797d83ea770":{"id":29,"title":"Vue 与 React 的核心差异有哪些？","type":"开放讨论题"},"518136384a02acb60282ea6d41ac788a31139accd1b74208ef5eede1dd8fa3bd":{"id":30,"title":"什么是虚拟 DOM？它一定比直接操作 DOM 快吗？","type":"开放讨论题"},"b1f272c59ea61fdac8225e160676e534ca35ed2454c09e390d587bbc327161a2":{"id":31,"title":"MySQL 索引为什么用 B+ 树而不是 B 树或 Hash？","type":"简答题"},"ec8fbe4fbeff575fa95d3f56dc6def620c1bcc99535dd94e300d7f543b9df06a":{"id":32,"title":"什么是回表？什么是覆盖索引？","type":"简答题"},"c5b959ce0db20a890ceb131eafb89dc578227f644730a33878d3b575615878fd":{"id":33,"title":"MySQL 事务的 ACID 与隔离级别？","type":"简答题"},"5501d6608c3cec8077086494e997b24a6598be037a8954701ad1643af699c460":{"id":34,"title":"什么是最左前缀原则？","type":"简答题"},"c5af82dd2f1165c59561f80883de22b5bb2a537f3dac84beaf78c5e3cdf5d7e5":{"id":35,"title":"如何排查慢 SQL？","type":"故障排查题"},"9ccfbaf5be7935a6f83e96af8ece47fc4104a52645fef0ca06e76e53c58c546a":{"id":38,"title":"char 与 varchar 的区别？怎么选？","type":"简答题"},"4853a4e9c036f1391dda41cf2e31bb3554ef2187324b937d6b69917536a46faa":{"id":40,"title":"Redis 常见数据类型及使用场景？","type":"简答题"},"05a93c8d73e3bbd781551974b4209beb70714abef9cc073ff2c1e98441136a00":{"id":44,"title":"什么是缓存与数据库一致性问题？如何保证？","type":"场景题"},"39aaa4dc36a7c83a6c0b63e89267d07395b6a04fdd395f5efb98c762db712ae6":{"id":45,"title":"Redis 跳表（zset）的原理？","type":"简答题"},"630b2c5e211a42ae0a09bc7de510fbddbb338bb9225e761df63429d8c6a6023d":{"id":46,"title":"如何使用 Redis 做限流？","type":"场景题"},"53b584c64bb263d70bbeba00af88af3d502f3e91e37941e0baf734f2c182ad95":{"id":47,"title":"如何查看 Linux 系统的 CPU、内存、磁盘使用情况？","type":"简答题"},"41b73f1a1b83c824b02fdf8e6fe2737c63a423b5bfa73d11e31bc0c6add602e3":{"id":48,"title":"chmod 755 是什么含义？","type":"简答题"},"87be845a83aaefc4122e1d633965a97b2a265552f8b500b8d66a726663b4d2d0":{"id":49,"title":"如何排查一个端口被占用、服务起不来的问题？","type":"故障排查题"},"a6f629f66fe378b1d51c0494e817d1e48c7d98c117ac64fb99571902ca67fe77":{"id":50,"title":"grep / awk / sed 的常见用法？","type":"简答题"},"160bbfa141b0c5d987e784ace56f5a0d3ad6c0598a5ccaa5737c82b8ba5d96cc":{"id":51,"title":"如何用 crontab 定时执行脚本？","type":"简答题"},"ccc09d2883ffddc27be98a30258b807748249e89d24bd7ba23422d74103b33c0":{"id":52,"title":"Docker 镜像与容器的区别？","type":"简答题"},"db4cf6a32b64b62dad36f6e6a98649b85f93cef8736bf24cbf4db193ca008a46":{"id":53,"title":"Dockerfile 最佳实践有哪些？","type":"简答题"},"aa28e33193eb8f25dce3cb8097bde1c1d28b2d192701b9aa9fbf78e022b65f46":{"id":54,"title":"Kubernetes 的核心组件有哪些？","type":"简答题"},"768ee7dd349064ff481d516d9ee4dbf6d4688e7ab9985479362dd3f3c69d2592":{"id":55,"title":"Pod、Deployment、Service 的关系？","type":"简答题"},"fb055aaf257bb1e215dcbc0838d9437fd01b958f0c82510579f82042a4cd698b":{"id":57,"title":"K8s 的 liveness 与 readiness 探针区别？","type":"简答题"},"5d451259e5a06bbe8d6650b3749e67b4761a4e2905641ce021a3ecc944b52be7":{"id":58,"title":"什么是 Helm？解决什么问题？","type":"简答题"},"9451c53e236df11a67920191b662195864030ff58e0d5dacbe8020c75a13ea96":{"id":59,"title":"如何实现 K8s 的滚动更新与回滚？","type":"场景题"},"e1830d07141f94fdde5c03cb576e70092778a90694996b2edfda751047b96505":{"id":60,"title":"TCP 三次握手与四次挥手的过程？","type":"简答题"},"1aabe9ecd248a41f2ea4163392784603a44ea551cc335053cbe9b20f2aa3cf45":{"id":61,"title":"TIME_WAIT 的作用与过多怎么办？","type":"简答题"},"8f5f6300063dac2e9058832a84a5597030009032361b6c85c51c9ecca08f89d8":{"id":62,"title":"HTTP 与 HTTPS 的区别？HTTPS 的握手过程？","type":"简答题"},"e46aa01d1bce6f1350c82cd0725cbdc3cd67120d78538c4ca264bc4744b6a393":{"id":63,"title":"GET 与 POST 的区别？","type":"简答题"},"c33b9309a1d817ddad472746b6de9b1e167312b81eb70839f30ccb1b91f69b3c":{"id":64,"title":"浏览器同源策略下，如何解决跨域资源共享？","type":"简答题"},"99d254f203633aa56ab3f754813237b0b674fee64a1d9d2e338d8d5be66966c6":{"id":66,"title":"什么是时间复杂度与空间复杂度？","type":"简答题"},"b14adbbcbd3725ea22d064f4635f4a0212cc96192c69dfad4118ddcdc0ce88b5":{"id":67,"title":"快速排序的思想与最坏情况？","type":"简答题"},"dc764c66e26e81e3702f96a6dcf0822b5bea3e2c63fe1a7165cab894380a2e94":{"id":68,"title":"哈希表冲突的解决方法？","type":"简答题"},"e0f871924a0d7050c974a5955453a672f1de8e76dba3934ad40bbfcff7abec72":{"id":69,"title":"二叉树、二叉搜索树、平衡二叉树、红黑树的关系？","type":"简答题"},"1a6c2ad96930039d4ecd8e3c1fcc722e90085c71353666ee8332a2895d54c236":{"id":70,"title":"什么是递归？写阶乘并说明栈溢出风险。","type":"编程题"},"61f28cd497c8571166dbf7ce23502a5a4baba348fc2b5e55a671e145d8bad0f9":{"id":71,"title":"如何判断链表是否有环？","type":"编程题"},"48f8943942ffc5f11f57107c678ad937ac780f68017e6ab0a19e9138ea70f97e":{"id":72,"title":"Top K 问题（最大 K 个数）有哪些解法？","type":"简答题"},"b38c6447c0990f5a7943a01f13530e9c960b5a24dcb530c71789c819314dac7a":{"id":73,"title":"Spring Boot 自动配置原理（@SpringBootApplication）？","type":"简答题"},"0dbbff0f6d700f1c2bd62b3e028ce7a2c4e4078fe88a786124d088a66768dbfd":{"id":74,"title":"Spring 的 IOC 与 DI 是什么？","type":"简答题"},"09ee006b2e59eadb159ddf9c013462a98f84eed2daaab6548884d3aa6231c684":{"id":75,"title":"Spring Bean 的作用域与生命周期？","type":"简答题"},"c4377c714fbd1db77c38a68d6079511a2c3953aefa2217b792a4c88b1f954292":{"id":76,"title":"Spring 事务传播行为有哪些？","type":"简答题"},"654098df2fbb64314cfde71fe379ea63ae4e9a80c2695386bd3801612f109393":{"id":77,"title":"@Transactional 失效的常见场景？","type":"简答题"},"592986a63cb5655a8862ba7d5022a2536c7c04390b736a8fddedf6bb3dc6980f":{"id":78,"title":"Spring Boot 中如何处理全局异常？","type":"简答题"},"1b12e4d5d34098ff774ad6756fabe5a7d9ecd3af0b322c70cdebebb90bf9f25e":{"id":79,"title":"MyBatis 中 #{} 与 ${} 的区别？","type":"简答题"},"f07236a7d9ec53ad9b655c71354da69de8bd9fb85128fb33d430b2d38ddde35c":{"id":80,"title":"Kafka 的核心概念有哪些？","type":"简答题"},"ad145d62ee4e28e719e914bd5412b889f8ed75205e3584eafaf159208d172def":{"id":81,"title":"Kafka 如何保证消息不丢失？","type":"简答题"},"3339b66eb39eeb735a8511f624b551e1d968cfd5fe4d265a3e69704ccdd15752":{"id":82,"title":"Kafka 消费组重平衡（rebalance）是什么？","type":"简答题"},"973262cc58e3c3395611d58d14d07e49485093c3af35556c201a2a838a33a8e9":{"id":83,"title":"Kafka 为什么吞吐高、速度快？","type":"简答题"},"ff538d48464576db373d1bfc318b09006e162454cb2549961ea7bdfaca0d0dbb":{"id":84,"title":"Kafka 与 RabbitMQ 如何选型？","type":"开放讨论题"},"43561e1bc69c22ffbc104c37787cea71947f2afd9fcd73f6d3654d1bd64f75c7":{"id":85,"title":"Transformer 的 Self-Attention 原理是什么？","type":"简答题"},"7412bd38b553609af416003c56bd32c3e599f770989527a8bab565a05c42980b":{"id":86,"title":"什么是 RAG（检索增强生成）？典型流程？","type":"简答题"},"01c3fc2128d3447e526514fe8f3b18e56c61444639377ffb327cb3b0d0cd5456":{"id":88,"title":"模型微调（Fine-tuning）与 RAG 如何选？","type":"开放讨论题"},"8c6588f5d021a049c48dbeef87a43c0028b4d4eace1e91d39fc6cdc882138783":{"id":89,"title":"向量数据库在 AI 应用中起什么作用？","type":"简答题"},"acdc4c286660f386c23a85c818a07e0f50698a5f2fa85f1c3fec28954554baa7":{"id":92,"title":"你最大的优点和缺点是什么？","type":"开放讨论题"},"7336ae237fa60703dc8660945f0388916d23b80a75c7869b67a5029d24b3ddb4":{"id":93,"title":"遇到与同事/领导的技术分歧怎么处理？","type":"场景题"},"27192cbcaaa320073ddaf17f25dca5d2710a07a7874c3aef00c9822029779d94":{"id":95,"title":"你为什么想离开上一家公司？","type":"开放讨论题"},"c4b7fbe9640124ee8c514cf079d4b4ed8114814e16701966eccf203caf0c2852":{"id":96,"title":"你期望的薪资是多少？如何谈薪？","type":"开放讨论题"},"418e82e05fd5baf47acf29e3e1f2115f8875d1ac4f9c2381450d62cf62e64c2f":{"id":97,"title":"项目中你遇到的最大困难是什么？怎么解决的？","type":"场景题"},"d184f0bc96fb5740e5776d82e569847e3208d7043f752a8be49ce9a87666ceef":{"id":98,"title":"你如何看待加班？","type":"开放讨论题"},"0b71236fde6e37920b2f097f7159a573a6be7ea0077801c6d36397faf5f19271":{"id":99,"title":"你有什么想问我们的？","type":"开放讨论题"}},"shards":{"s00":{"sha256":"00a3de5b98cabfc0eb0bf96dd252ffb95d2d32ccadc3031c50ec5549e822493c","metaSha256":"d8adfa09215c20abb47e9860f03ef095c54a319cfcab8fa8188f4c77fd9d75bb","proofSha256":"8aea25283874e67ad39c5df0e4d6d5aa96fb8c7ec9dcc2ef180730adfbdb16f1","questionCount":241,"reviewedCount":231},"s01":{"sha256":"7c2a3786f8f00acb5205817d41d674fa86341d4a3fac6f4a90fb902530c89561","metaSha256":"7d9bf22a4abd29e110bafeccf13dea4b21097aa164177f56c864fc99d881171c","proofSha256":"2850e5d21161c7cb6879548f3d221d6aba3f3f00fbb99cf77a58d5ae5679d13a","questionCount":244,"reviewedCount":228},"s02":{"sha256":"a5e075d584e1eda5a9f2e1bc1ced41fd92be375fee64a7506049b60cd010c263","metaSha256":"2f48d799894e39d4af9c05000a6175a60bc4cf043da9ac0e51934e760ebbf0c7","proofSha256":"70b6b8b62172ec0d72621a297930f410fc963d74483e19433bc20039718c41fa","questionCount":241,"reviewedCount":220},"s03":{"sha256":"8918d72ca3b19450ff683e32765a49b2c7d8603dbf952879e3c6d3d1489a8b9b","metaSha256":"4da071a4db71dd989de877077d046d9edfa104f58f98437d2439d09486cca36c","proofSha256":"b5e432cfbdc3bbac84baa66aa673ea769a8b4b8373b9ead6dfe1adbd68c44494","questionCount":245,"reviewedCount":228},"s04":{"sha256":"1c9bcc00908570a06f46adaafe796bd9620df6a40d63845a8cf3def76ff28916","metaSha256":"5b5812139790497e634b104b1c310d64ead1784954bd97a65fd010dad6461675","proofSha256":"ae0d68829a25b2c151c140e4b187230fdbb3493e2e710a270ab3e389fa11a3e4","questionCount":260,"reviewedCount":250},"s05":{"sha256":"562d220ea79c63bc636ead451ad7685d688781cffed55ff6884cfbc8be3a59e2","metaSha256":"6dba70c40184c4a0d5eb1d72bb33b4d52cd085c45b9e02ae1a503224be2e0ed3","proofSha256":"2f876526ab459ac2efb7239e3b36e988af7640addbc2319069a8dbec5d3e65ee","questionCount":273,"reviewedCount":259},"s06":{"sha256":"8471fde563244004e738dc3d00d6d2a63a612618febdaaef1830ac8fe7e43853","metaSha256":"582c4ed11e33cf35ef2ed4696efce0a9ddc4394312c06017507bb9c0cc9a78fe","proofSha256":"2dc28af937442413f1a33cabc106f749dfaea18ed660fa91e30694d3beb29f13","questionCount":294,"reviewedCount":254},"s07":{"sha256":"c831d242b042101b490dea1da76f1e460865326ee7b9e6b3df754069fc501b55","metaSha256":"60b30969ba487f953d44dad3a243b96eeb85200055a4ec9e0fad5ab57c8fd7f3","proofSha256":"354a02332be272c87625354231643b9a363a8181b3e9d47e6e0afa76cfcf2717","questionCount":299,"reviewedCount":283},"s08":{"sha256":"30e09eaceed8df8091f060183b7dd38125a364ae219d4c6c895f981eb14da0db","metaSha256":"b69b26d94a5cd2f6c2f1258c536b886054a42982985f1bbac605958b944f3b4d","proofSha256":"e2677aed5362512712963b2f313c1237603c2ba6428cf26d460467a1a9b4c954","questionCount":193,"reviewedCount":180}},"manifestSha256":"65d6dd8fae08e9948e6fb83a98a3175c80993e7bc2f9fb0eb67c6cbeb44a2bc1","publishedSha256":"1548497bc7d4b882b33aa810dfe5121a5c0e5972c3bf69259cbb237bfc9bbb1a"}/*END_PUBLIC_QUESTION_CACHE_FENCE_V2*/;
  const fence=QualityFenceV2.create(qualityAnchor,{clientRelease:window.PAGE_VER,store:{
    get:key=>DB.getSetting(key),put:(key,value)=>DB.setSetting(key,value)
  }});
  S.qualityFence=fence;
  S.qualityPolicy={version:qualityAnchor.version,at:qualityAnchor.at,questions:fence.questions};
  S.requiresCurrentQuestion=fence.requiresCurrentQuestion;
  const withdrawn=qualityAnchor.withdrawnQuestions||{},hasWithdrawals=Object.keys(withdrawn).length>0;
  function withdrawalOf(q){
    if(!q||q._qualityImported||q._qualityLocal)return null;
    const w=Object.hasOwn(withdrawn,String(q.id))&&withdrawn[q.id];
    return w&&Number.isSafeInteger(w.createdAt)&&q.createdAt===w.createdAt?w:null;
  }
  S.isOfficialWithdrawn=q=>!!withdrawalOf(q);
  function withdrawnView(q,w){
    const replacement=Number.isSafeInteger(w.replacementId)&&w.replacementId>0&&w.replacementId!==q.id&&!Object.hasOwn(withdrawn,String(w.replacementId))?w.replacementId:null;
    return {...q,status:"offline",title:"题目 #"+q.id+" 已下线",body:"本题已下线，暂不提供原题内容和参考答案。原题号及已有学习记录保留。",answer:"",
      source:"",aiScore:0,tags:[],relatedIds:[],reviewedAt:0,reviewedBy:null,firstPrinciples:null,_qualityPending:false,_qualityWithdrawn:true,withdrawnReplacementId:replacement};
  }
  S.legacyAI=q=>withdrawalOf(q)||q?._qualityWithdrawn?"paused-withdrawn":fence.legacyAI(q);
  async function readQuestionRows(ids){
    return db.transaction("r",db.questions,db.settings,async()=>{
      const at=await DB.getSetting("cloudSyncedAt");
      const rows=ids?await db.questions.bulkGet(ids):await db.questions.toArray();
      return {at,rows};
    });
  }
  async function safeRows(pack){
    if(!hasWithdrawals)return fence.safeViews(pack.rows,pack.at);
    // The verified release anchor is authoritative even over an older cached row.
    const rows=pack.rows.map(q=>{const w=withdrawalOf(q);return w?withdrawnView(q,w):q;});
    const views=await fence.safeViews(rows,pack.at);
    return Promise.all(views.map(async(q,i)=>{
      // Legacy seed IDs may differ from the official ID; only a matched seed digest identifies it.
      const raw=pack.rows[i];
      if(!q?._qualitySeed||raw?._qualitySeed||q._qualityLocal||q._qualityImported)return q;
      try{
        const data=QualityFenceV2.canonical([raw.title||"",raw.body||"",raw.answer||""]);
        const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(data));
        const seed=qualityAnchor.oldSeed?.[[...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,"0")).join("")];
        const w=seed&&Object.hasOwn(withdrawn,String(seed.id))?withdrawn[seed.id]:null;
        return w?withdrawnView(q,w):q;
      }catch(_){return q;} // Fence already withholds old sensitive content if proof is unavailable.
    }));
  }
  S.publicQuestionView=async(q,at)=>(await safeRows({rows:[q],at}))[0];
  S.isPrivateReviewedDraft=q=>!!(window.Auth?.isAdmin?.()&&q?._qualityAdminDraft?.id===q.id&&
      q._qualityAdminDraft.createdAt===q.createdAt&&q._qualityAdminDraft.release<=qualityAnchor.release&&
      q._qualityAdminDraft.at<=qualityAnchor.at&&fence.questions[q.id]?.c===q.createdAt);

  /* 内存缓存 */
  S.categories = [];
  S.positions = [];
  S.positionSkills = [];
  S.questions = [];
  S.removedQuestions = {};
  S.catMap = new Map();
  S.posMap = new Map();
  S.catCounts = {};      // categoryId -> 含子孙的题目数
  S.catDirect = {};      // categoryId -> 直接题目数
  S.fuse = null;

  S.reload = async function () {
    const [categories,positions,positionSkills,pack,removed,weakCount]=await Promise.all([db.categories.toArray(),db.positions.toArray(),db.positionSkills.toArray(),readQuestionRows(),DB.getSetting("removedMap"),db.weakBank.count()]);
    const safe=await safeRows(pack);
    S.categories=categories;S.positions=positions;S.positionSkills=positionSkills;S.questions=safe;S.removedQuestions=removed||{};
    if (window.Roadmap) Roadmap.invalidate();
    S.catMap = new Map(S.categories.map(c => [c.id, c]));
    S.posMap = new Map(S.positions.map(p => [p.id, p]));
    S._computeCounts();
    const paths=new Map();
    S.questions.forEach(q=>{q.catName=S.catName(q.categoryId);if(!paths.has(q.categoryId))paths.set(q.categoryId,S.categoryPath(q.categoryId));q.catPath=paths.get(q.categoryId).slice();q.type=Search.questionType(q.type);});
    S.fuse = Search.lazy(S.questions.filter(q=>!q._qualityWithdrawn)); // Build the exact original Fuse index only on the first real search of this data generation.
    S.weakCount=weakCount;
  };

  S._computeCounts = function () {
    S.catCounts = {}; S.catDirect = {};
    S.questions.forEach(q => {
      if (q._qualityWithdrawn) return;
      if (q.categoryId != null) { S.catDirect[q.categoryId] = (S.catDirect[q.categoryId] || 0) + 1; }
    });
    // 自底向上累加到祖先
    const byDepth = S.categories.slice().sort((a, b) => b.depth - a.depth);
    byDepth.forEach(c => {
      const d = S.catDirect[c.id] || 0;
      S.catCounts[c.id] = (S.catCounts[c.id] || 0) + d;
      if (c.parentId) S.catCounts[c.parentId] = (S.catCounts[c.parentId] || 0) + (S.catCounts[c.id] || 0);
    });
  };

  /* 分类辅助 */
  S.catName = function (id) { const c = S.catMap.get(id); return c ? c.name : ""; };
  S.categoryPath = function (id) {
    const path = []; let cur = S.catMap.get(id);
    while (cur) { path.unshift(cur.name); cur = S.catMap.get(cur.parentId); }
    return path;
  };
  S.getCategory = id => S.catMap.get(id);
  S.childrenOf = function (parentId) { return S.categories.filter(c => c.parentId === (parentId || 0)).sort((a, b) => a.sort - b.sort); };
  S.descendantIds = function (id) {
    const out = []; const stack = [id];
    const seen = new Set([id]);
    while (stack.length) {
      const cur = stack.pop();
      for (const c of S.categories) if (c.parentId === cur && !seen.has(c.id)) {
        seen.add(c.id); out.push(c.id); stack.push(c.id);
      }
    }
    return out;
  };

  /* 构建用于前端的分类树（含题目数） */
  S.categoryTree = function () {
    const build = (parentId) => S.childrenOf(parentId).map(c => ({
      ...c, count: S.catCounts[c.id] || 0, children: build(c.id)
    }));
    return build(0);
  };

  /* 岗位 */
  S.positionsByStage = function () {
    const map = new Map();
    S.positions.forEach(p => {
      if (!map.has(p.stage)) map.set(p.stage, []);
      map.get(p.stage).push(p);
    });
    return Array.from(map.entries()).map(([stage, list]) => ({ stage, list }));
  };
  S.getPosition = id => S.posMap.get(id);
  /* 岗位完整显示名：含细分方向时为「岗位名·方向」，否则为岗位名 */
  S.posFullName = function (p) { if (!p) return ""; return p.direction ? (p.name || "") + "·" + p.direction : (p.name || ""); };
  /* 去重 key：名字 + 细分方向，同名异方向视为不同岗位 */
  S.posKey = function (p) { return (p.name || "") + "|" + (p.direction || ""); };
  S.skillsOf = function (positionId) { return S.positionSkills.filter(s => s.positionId === positionId); };
  // 一次展开技能分类，供整轮抽题和复盘复用。分类入口只统计点进去能看到的题。
  S.skillMatcher = function (skill, categoryOnly = false) {
    const ids = skill.categoryId != null
      ? new Set([skill.categoryId, ...S.descendantIds(skill.categoryId)]) : null;
    if (ids && categoryOnly) return q => ids.has(q.categoryId);
    return q => !!(ids?.has(q.categoryId) || (skill.techName &&
      (q.catName === skill.techName || (q.tags || []).includes(skill.techName))));
  };
  S.matchPosition = function (q, pos) {
    if (!pos) return false;
    // 优先按 id 精确匹配（方向岗位各自独立题库）
    const ids = q.positionIds || [];
    if (pos.id != null && ids.length) return ids.includes(pos.id);
    // 旧导入数据可能只有名字；细分岗位须匹配完整方向名。
    return !!pos.name && (q.positionNames || []).includes(S.posFullName(pos));
  };
  // 旧题库的并集同步会重新引入已摘除的岗位。只剔除双方明确记录的旧关联。
  S.mergeQuestionPositions = function (local, remote, names) {
    const ids = local.positionIds || [], incoming = remote.positionIds || [];
    const removed = new Set(remote.removedPositionIds || []);
    const locallyRemoved = new Set(local.removedPositionIds || []);
    const merged = [...new Set([...ids.filter(id => !removed.has(id) || local.updatedAt > remote.updatedAt),
      ...incoming.filter(id => !locallyRemoved.has(id) || remote.updatedAt > local.updatedAt)])];
    const labels = new Map();
    for (const q of [local, remote]) {
      (q.positionIds || []).forEach((id, i) => {
        if (q.positionNames?.[i]) labels.set(id, q.positionNames[i]);
      });
    }
    const positionIds = merged.filter(id => names.get(id) || labels.get(id));
    const positionNames = positionIds.map(id => names.get(id) || labels.get(id));
    const removedPositionIds = [...new Set([...locallyRemoved, ...removed])]
      .filter(id => !positionIds.includes(id));
    return { positionIds, positionNames, removedPositionIds };
  };
  S.questionCountForPosition = function (pos) {
    if (!pos) return 0;
    const target = typeof pos === "string" ? { name: pos } : pos;
    return S.questions.filter(q => !q._qualityWithdrawn && S.matchPosition(q, target)).length;
  };
  S.getCategoryByName = function (name) { return S.categories.find(c => c.name === name); };
  /* 从当前 seed.js 的 categoryTree 展开出所有分类名（兜底，防止 IndexedDB 分类表过旧未包含新增叶子） */
  S.categoryNamesFromSeed = function () {
    if (typeof window === "undefined" || !window.SEED || !window.SEED.categoryTree) return new Set();
    const names = new Set();
    const walk = (nodes) => {
      for (const n of nodes || []) {
        if (n.name) names.add(n.name);
        if (n.children) walk(n.children);
      }
    };
    walk(window.SEED.categoryTree);
    return names;
  };
  /* 判断一个名字是否对应任何分类（DB 中已有或当前 seed 中存在） */
  S.isCategoryName = function (name) {
    if (!name) return false;
    return !!S.getCategoryByName(name) || S.categoryNamesFromSeed().has(name);
  };
  /* 隐藏岗位：岗位名与某个分类名相同，就不应该在岗位体系/岗位管理里显示（它是分类，不是岗位） */
  S.isHiddenPosition = function (p) {
    if (!p || !p.name) return false;
    return S.isCategoryName(p.name);
  };
  /* 伪岗位检测：岗位名与某个分类名相同，且没有实质关联内容（无题目、无技术栈），可安全删除 */
  S.isFakePosition = function (p) {
    if (!S.isHiddenPosition(p)) return false;
    if (S.questionCountForPosition(p) > 0) return false;
    if (S.skillsOf(p.id).length > 0) return false;
    return true;
  };

  /* 题目查询 */
  S.getQuestion = async function (id) {
    const q=(await safeRows(await readQuestionRows([id])))[0];
    if(q||!hasWithdrawals||!Object.hasOwn(withdrawn,String(id)))return q;
    const w=withdrawn[id];return withdrawnView({id:Number(id),createdAt:w.createdAt},w);
  };
  S.getEditingQuestion=async function(id){return window.Auth?.isAdmin?.()?await db.questions.get(id):null;};
  S.allQuestions = () => S.questions;
  S.browsableQuestions = () => S.questions.filter(q=>!q._qualityWithdrawn);
  S.published = () => S.questions.filter(q => q.status === "published");
  S.positionPool = pos => pos ? S.questions.filter(q => q.status === "published" && S.matchPosition(q, pos)) : [];
  S.skillPool = (skill, pool = S.published()) => pool.filter(S.skillMatcher(skill));
  S.mockCounts = function (size) {
    if (!size) return [];
    const limit = Math.min(20, size);
    return [5, 10, 15, 20].filter(n => n < limit).concat(limit);
  };
  // 续练跟随开卷时的题号，不受后续岗位、分类和难度调整影响。
  S.resumeQuiz = function (quiz, byId) {
    const ids = [], indices = [], answers = {}, marks = {};
    let focus = -1;
    for (const [index, source] of quiz.ids.entries()) {
      const id = byId.has(source) ? source : Number(S.removedQuestions[source]);
      if (!byId.has(id)) continue;
      let slot = ids.indexOf(id);
      if (slot < 0) {
        slot = ids.push(id) - 1;
        indices.push(index);
      }
      if (index >= quiz.i && focus < 0) focus = slot;
      const answer = quiz.answers?.[source];
      if (answer && answer !== answers[id]) answers[id] = [answers[id], answer].filter(Boolean).join("\n\n");
      if (quiz.marks?.[source] && (!marks[id] || source === id)) marks[id] = quiz.marks[source];
    }
    if (!ids.length) return null;
    return { ...quiz, ids, i: focus < 0 ? ids.length - 1 : focus, answers, marks, indices, original: quiz };
  };
  // 双端合并按原试卷的题号序列识别同一场小测。只在交卷时换成实际计分题号。
  S.quizDraft = function (view, progress) {
    const original = view.original;
    const row = { ...original, i: view.indices[progress.i], at: progress.at, left: progress.left,
      answers: { ...original.answers }, marks: { ...original.marks } };
    for (const [index, id] of view.ids.entries()) {
      const key = original.ids[view.indices[index]];
      if (progress.answers[id] != null) row.answers[key] = progress.answers[id];
      if (progress.marks[id]) row.marks[key] = progress.marks[id];
    }
    for (const [index, key] of original.ids.entries()) {
      // 同卷中两个旧题合并为一题时，答案已合并到首个位置。
      if (!view.indices.includes(index) && (view.ids.includes(key) || view.ids.includes(Number(S.removedQuestions[key])))) {
        delete row.answers[key];
        delete row.marks[key];
      }
    }
    return row;
  };
  const jobAliases = {
    Java: ["Java后端", "JDK"], Python: ["Python后端"], Go: ["Golang"],
    JavaScript: ["Java Script", "JS", "JavaScript基础"], TypeScript: ["Type Script", "TS", "TypeScript前端"],
    "Node.js": ["NodeJS", "Node.js后端"], "Next.js": ["NextJS"], Nuxt: ["Nuxt.js", "NuxtJS"],
    Vue: ["Vue.js", "VueJS"], Vue2: ["Vue 2"], Vue3: ["Vue 3"], React: ["React.js", "ReactJS"],
    Kubernetes: ["K8s"], PostgreSQL: ["Postgres"], Elasticsearch: ["Elastic Search"],
    JVM: ["JVM调优"], SQL: ["SQL基础"], Linux: ["Linux操作系统"],
    Git: ["Git版本控制"], 微服务: ["微服务架构"], 分布式: ["分布式系统"],
    "HTTP与HTTPS": ["HTTP", "HTTPS"], "TCP/IP协议": ["TCP/IP"],
    LLM: ["LLM原理", "大语言模型"], RAG: ["RAG检索增强生成", "检索增强生成"],
    "机器学习": ["机器学习基础"], "自然语言处理": ["自然语言处理NLP", "NLP"],
    "计算机视觉": ["计算机视觉CV"], Shell: ["Shell脚本"]
  };
  // ReAct 是 Agent 推理方法。把库名末尾的 .js 合并，避免 JS 专项匹配到所有框架。
  const jobText = value => String(value || "").normalize("NFKC").replace(/\bReAct\b/g, " ")
    .toLowerCase().replace(/(\w)\.js\b/g, "$1js").trim();
  const jobKey = value => jobText(value).replace(/\s+/g, "");
  function jobPattern(terms) {
    const parts = terms.slice().sort((a, b) => b.length - a.length).map(name => {
      const key = jobText(name);
      const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s*");
      // 保留中英文相邻和版本号，避免把 JavaScript、MySQL、Django 拆成其他技术。
      const left = /^[a-z]/.test(key) ? "\\b" : "";
      const right = /[a-z0-9+#]$/.test(key) ? "(?![a-z]|[0-9]+[a-z])" : "";
      const suffix = key === "react" ? "(?!\\s*native\\b)" : key === "java" ? "(?!\\s*script\\b)" : "";
      return left + escaped + right + suffix;
    });
    return parts.join("|");
  }
  S.jobQuestions = function (text, status = () => "new") {
    const names = new Map();
    const add = (term, name) => {
      if (jobKey(term).length >= 2 && !names.has(jobKey(term))) names.set(jobKey(term), {term, name});
    };
    for (const [name, aliases] of Object.entries(jobAliases)) {
      // 带空格的别名同时匹配紧凑写法，例如 Vue 3 和 Vue3。
      for (const term of [...aliases, name]) add(term, name);
    }
    for (const c of S.categories) add(c.name, c.name);
    for (const skill of S.positionSkills) add(skill.techName, skill.techName);
    for (const name of ["Pinia", "Vuex", "Svelte", "LangGraph", "OpenTelemetry", "DevOps", "CI/CD", "Nginx", "Nacos", "Hadoop", "MQTT"]) add(name, name);
    const pattern = new RegExp(jobPattern([...names.values()].map(x => x.term)), "g");
    const found = new Set();
    // 先取最长词，单独列出的 Spring 和 Spring Boot 仍可各自匹配。
    for (const match of jobText(text).matchAll(pattern)) found.add(names.get(jobKey(match[0])).name);
    const groups = [...found].map(name => {
      const terms = [name, ...(jobAliases[name] || [])];
      if (name === "Vue") terms.push("Vue 2", "Vue 3");
      const categoryKeys = new Set(terms.map(jobKey));
      return { name, categoryKeys, pattern: new RegExp(jobPattern(terms)), rows: [] };
    });
    if (groups.length) {
      for (const q of S.published()) {
        const category = jobKey(q.catName);
        const tags = (q.tags || []).map(jobText);
        const title = jobText(q.title);
        for (const g of groups) {
          const rank = g.categoryKeys.has(category) ? 0 : tags.some(t => g.pattern.test(t)) ? 1 : g.pattern.test(title) ? 2 : -1;
          if (rank >= 0) g.rows.push({ q, rank, state: status(q.id) });
        }
      }
    }
    const priority = { weak: 0, new: 1, done: 2, mastered: 3 };
    for (const g of groups) {
      g.rows.sort((a, b) => priority[a.state] - priority[b.state] || a.rank - b.rank || a.q.id - b.q.id);
    }
    const hits = groups.filter(g => g.rows.length);
    return {
      groups: hits, missing: groups.filter(g => !g.rows.length).map(g => g.name),
      terms: hits.map(g => g.name), list: S.jobSelection(hits).slice(0, 10)
    };
  };
  S.jobSelection = function (groups, filter = "all") {
    const selected = new Map();
    const lists = groups.map(g => g.rows.filter(row => filter === "all" || row.state === filter));
    // 每个方向轮流取一题，多方向共用题目只出一次。
    for (let i = 0; lists.some(rows => i < rows.length); i++) {
      for (const rows of lists) {
        const q = rows[i]?.q;
        if (q) selected.set(q.id, q);
      }
    }
    return [...selected.values()];
  };
  /* 展示和练习共用题单。小题库按原顺序列出，不做分组。 */
  S.positionPlan = function (pool) {
    if (pool.length < 5) return { all: pool };
    const base = pool.filter(q => q.difficulty === "初级" || q.difficulty === "中级").slice(0, 8);
    const picked = new Set(base.map(q => q.id));
    const rest = pool.filter(q => !picked.has(q.id)).slice(0, 16);
    return { base, adv: rest.slice(0, 8), sprint: rest.slice(8), all: base.concat(rest) };
  };

  /* 收藏 / 历史 */
  S.isFavorite = async function (qid) { const r = await db.favorites.where("questionId").equals(qid).first(); return !!r; };
  S.addFavorites = async function (ids) {
    const count = await db.transaction("rw", db.questions, db.favorites, async () => {
      const existing = await db.favorites.where("questionId").anyOf(ids).keys();
      const missing = [...new Set(ids)].filter(id => !existing.includes(id));
      if (!missing.length) return 0;
      const questions = (await db.questions.bulkGet(missing)).filter(Boolean);
      const createdAt = Date.now();
      await db.favorites.bulkAdd(questions.map(q => ({ questionId: q.id, createdAt })));
      await db.questions.bulkPut(questions.map(q => ({ ...q, favorites: (q.favorites || 0) + 1 })));
      return questions.length;
    });
    if (count) await S.reload();
    return count;
  };
  S.toggleFavorite = async function (qid) {
    const r = await db.favorites.where("questionId").equals(qid).first();
    const q = await db.questions.get(qid);
    if (r) {
      await db.favorites.delete(r.id);
      if (q) await db.questions.update(qid, { favorites: Math.max(0, (q.favorites || 0) - 1) });
      await S.reload();
      return false;
    }
    await db.favorites.add({ questionId: qid, createdAt: Date.now() });
    if (q) await db.questions.update(qid, { favorites: (q.favorites || 0) + 1 });
    await S.reload();
    return true;
  };
  S.getFavorites = async function () {
    const fs = await db.favorites.orderBy("createdAt").reverse().toArray();
    /* bulkGet 一次取全部题目，替代逐条 await get 的 N+1 查询 */
    const pack = await readQuestionRows(fs.map(f => f.questionId));const qs=await safeRows(pack);
    const qmap = new Map(); qs.forEach(q => { if (q) qmap.set(q.id, q); });
    return fs.filter(f => qmap.has(f.questionId)).map(f => qmap.get(f.questionId));
  };
  S.addHistory = async function (qid) {
    if(hasWithdrawals&&withdrawalOf(await db.questions.get(Number(qid))))return;
    const existing = await db.histories.where("questionId").equals(qid).first();
    if (existing) await db.histories.delete(existing.id);
    /* views：重访计数（第 1 次访问记 1），「看过 N 次」是薄弱信号 */
    await db.histories.add({ questionId: qid, createdAt: Date.now(), views: ((existing && existing.views) || 0) + 1 });
    const all = await db.histories.toArray();
    if (all.length > 300) { all.sort((a, b) => a.createdAt - b.createdAt); for (const h of all.slice(0, all.length - 300)) await db.histories.delete(h.id); }
  };
  S.removeHistory = async function (qid) {
    await db.histories.where("questionId").equals(qid).delete();
  };
  S.getHistories = async function () {
    const hs = await db.histories.orderBy("createdAt").reverse().toArray();
    /* bulkGet 一次取全部题目，替代逐条 await get 的 N+1 查询 */
    const pack = await readQuestionRows(hs.map(h => h.questionId));const qs=await safeRows(pack);
    const qmap = new Map(); qs.forEach(q => { if (q) qmap.set(q.id, q); });
    return hs.filter(h => qmap.has(h.questionId)).map(h => ({ q: qmap.get(h.questionId), at: h.createdAt, views: h.views || 1 }));
  };
  /* 一次性修复：历史上路由字符串 id 被直接写入 histories（questionId 为字符串），
     导致读取时 bulkGet 数字主键全部 miss（浏览历史页永远为空）。
     把字符串 questionId 转为数字并去重（已存在数字行只保留最早/既有行，删字符串行）。 */
  S.repairHistoryIds = async function () {
    const rows = await db.histories.toArray();
    const bad = rows.filter(h => typeof h.questionId !== "number" && /^\d+$/.test(String(h.questionId)));
    if (!bad.length) return 0;
    const numIds = new Set(rows.filter(h => typeof h.questionId === "number").map(h => h.questionId));
    let fixed = 0;
    for (const b of bad) {
      await db.histories.delete(b.id);
      const nid = parseInt(b.questionId);
      if (!numIds.has(nid)) { numIds.add(nid); await db.histories.add({ questionId: nid, createdAt: b.createdAt }); fixed++; }
    }
    return fixed;
  };

  /* 薄弱题本：标记「不熟悉 / 不会」的题目持久化收集
     关联键同时存 questionId 与 title 双重冗余：题目以 Dexie 自增主键(id)入库，
     云端同步 clear+bulkAdd 或本地重建都可能让 id 错位于"另一道题"，
     因此取回时若按 id 找不到（或题目已被删除），用 title 兜底定位原题。 */
  /* ---------- 错题重练（艾宾浩斯记忆曲线调度） ----------
     间隔序列：5分钟 → 30分钟 → 12小时 → 1天 → 2天 → 4天 → 7天 → 15天
     会了：box+1 并按新间隔排期；还不会：回到 box=0，5分钟后重来。 */
  S.EBBS = [5 * 60e3, 30 * 60e3, 12 * 3600e3, 864e5, 2 * 864e5, 4 * 864e5, 7 * 864e5, 15 * 864e5];
  S.EBBS_LABEL = ["5分钟", "30分钟", "12小时", "1天", "2天", "4天", "7天", "15天"];
  S.weakLabel = w => {
    if (!["unknown","familiar"].includes(w.marked)) return "历史标记 · 待复习";
    const repeated = w.updatedAt > w.createdAt && (!w.lastOkAt || w.updatedAt > w.lastOkAt);
    return (repeated ? "反复答错" : "首次答错") + (w.marked === "familiar" ? " · 不熟悉" : " · 不会");
  };
  S.addWeak = async function (qid, marked) {
    if(hasWithdrawals&&withdrawalOf(await db.questions.get(Number(qid))))return;
    const q = await S.getQuestion(qid);
    const title = q ? (q.title || "") : "";
    const now = Date.now();
    const existing = await db.weakBank.where("questionId").equals(qid).first();
    const repeated = !!existing;
    const box = marked === "familiar" && !repeated ? 1 : 0;
    const wait = repeated && marked === "unknown" ? 2 * 60e3 : S.EBBS[box];
    const values = { marked, title, updatedAt: now, box, dueAt: now + wait };
    if (existing) await db.weakBank.update(existing.id, values);
    else await db.weakBank.add({ questionId: qid, createdAt: now, ...values });
    S.weakCount = await db.weakBank.count();
  };
  S.removeWeak = async function (qid) {
    const existing = await db.weakBank.where("questionId").equals(qid).first();
    if (existing) { await db.weakBank.delete(existing.id); S.weakCount = await db.weakBank.count(); }
  };
  S.isWeak = async function (qid) { const r = await db.weakBank.where("questionId").equals(qid).first(); return !!r; };
  /* 单题复习详情：详情页展示记忆曲线状态用（box 阶段 / 下次到期时间） */
  S.reviewDelay = dueAt => {
    const minutes = Math.ceil((dueAt - Date.now()) / 60000);
    if (minutes <= 0) return "待复习";
    if (minutes < 60) return minutes + "分钟后";
    if (minutes < 1440) return Math.ceil(minutes / 60) + "小时后";
    return Math.ceil(minutes / 1440) + "天后";
  };
  S.weakInfo = async function (qid) {
    const w = await db.weakBank.where("questionId").equals(qid).first();
    if (!w) return null;
    if (!w.dueAt) { w.box = 0; w.dueAt = (w.createdAt || Date.now()) + S.EBBS[0]; }
    return { box: w.box || 0, dueAt: w.dueAt, marked: w.marked || "" };
  };
  async function weakSnapshot(){
    const pack=await db.transaction("r",db.weakBank,db.questions,db.settings,async()=>{
      const at=await DB.getSetting("cloudSyncedAt");
      const ws=await db.weakBank.toArray();
      const rows=[];
      for(const w of ws){
        let q=w.questionId!=null?await db.questions.get(w.questionId):null;
        if(!q&&w.title)q=await db.questions.where("title").equals(w.title).first();
        rows.push(q);
      }
      return {at,ws,rows};
    });
    const rows=await safeRows(pack);
    return pack.ws.map((w,i)=>({w,q:rows[i]}));
  }
  S.getWeakQuestions = async function () {
    const pairs=await weakSnapshot();
    pairs.sort((a,b)=>(b.w.updatedAt||b.w.createdAt)-(a.w.updatedAt||a.w.createdAt));
    const out=[],seen=new Set();
    for(const {w,q} of pairs){
      if(!q||q.status!=="published"||seen.has(q.id))continue;
      seen.add(q.id);q._weakMarked=w.marked;out.push(q);
    }
    return out;
  };
  S.clearWeak = async function () { await db.weakBank.clear(); S.weakCount = 0; };
  S.weakList = async function () {
    const pairs=await weakSnapshot(),now=Date.now(),due=[],upcoming=[];
    for(const {w,q} of pairs){
      if(q?._qualityWithdrawn)continue;
      if(!w.dueAt){w.box=0;w.dueAt=(w.createdAt||now)+S.EBBS[0];db.weakBank.update(w.id,{box:0,dueAt:w.dueAt});}
      if(!q||q.status!=="published")continue;
      w._q=q;(w.dueAt<=now?due:upcoming).push(w);
    }
    due.sort((a,b)=>a.dueAt-b.dueAt);upcoming.sort((a,b)=>a.dueAt-b.dueAt);
    return {due,upcoming};
  };
  S.weakGrade = async function (qid, ok) {
    if(hasWithdrawals&&withdrawalOf(await db.questions.get(Number(qid))))return;
    const w = await db.weakBank.where("questionId").equals(qid).first();
    if (!w) return;
    const now = Date.now();
    if (ok) { const nb = Math.min((w.box || 0) + 1, S.EBBS.length - 1); await db.weakBank.update(w.id, { box: nb, dueAt: now + S.EBBS[nb], lastOkAt: now, updatedAt: now }); }
    else await db.weakBank.update(w.id, { box: 0, dueAt: now + S.EBBS[0], updatedAt: now });
  };
  S.incViews = async function (qid) { const q=await db.questions.get(qid);if(q&&!withdrawalOf(q)){const views=(q.views||0)+1;await db.questions.update(qid,{views});const local=S.questions.find(row=>row.id===qid);if(local)local.views=views;} };

  /* Only explicit admin saves carry a local-only public amendment intent.
     Never export this marker, never infer publication from arbitrary cached rows. */
  const adminFields=["title","type","body","answer","source","categoryId","difficulty","positionIds","positionNames","removedPositionIds","years","tags","relatedIds"];
  function adminIntent(old,data,kind){
    const prev=old?._adminIntent, m=prev?JSON.parse(JSON.stringify(prev)):{kind,release:qualityAnchor.release,at:qualityAnchor.at,before:{},keys:[]};
    if(m.kind==="add"){m.keys=adminFields.filter(k=>(Object.hasOwn(data,k)?data[k]:old?.[k])!==undefined);return m;}
    for(const k of adminFields)if(Object.hasOwn(data,k)&&QualityFenceV2.canonical(data[k]??null)!==QualityFenceV2.canonical(old?.[k]??null)){
      if(!Object.hasOwn(m.before,k))m.before[k]=JSON.parse(JSON.stringify(old?.[k]??null));
      if(!m.keys.includes(k))m.keys.push(k);
    }
    m.keys.sort();return m;
  }
  /* 题目版本与 CRUD */
  S.addQuestion = async function (data) {
    const now = Date.now();
    const row = {
      categoryId: data.categoryId ?? null,
      title: data.title || "未命名题目",
      body: data.body || "",
      answer: data.answer || "",
      difficulty: data.difficulty || "中级",
      type: Search.questionType(data.type) || "简答题",
      positionIds: data.positionIds || [],
      positionNames: data.positionNames || [],
      years: data.years || "",
      tags: data.tags || [],
      source: data.source || "manual",
      aiScore: data.aiScore || 0,
      status: data.status || "draft",
      views: 0, favorites: 0,
      relatedIds: data.relatedIds || [],
      remark: data.remark || "",
      createdAt: now, updatedAt: now
    };
    if(window.Auth?.isAdmin?.()&&row.status==="published")row._adminIntent=adminIntent(null,row,"add");
    return await db.questions.add(row);
  };
  S.updateQuestion = async function (id, data) {
    if (data.type) data = { ...data, type: Search.questionType(data.type) };
    const old = await db.questions.get(id);
    if(old&&fence.questions[id]?.c===old.createdAt&&!old._qualityImported){
      const view=await S.getQuestion(id);
      if(!window.Auth?.isAdmin?.()||(view?._qualityPending&&!S.isPrivateReviewedDraft(old)))throw Error("请先取得已校验新版，再编辑本题。");
      data={...data,_qualityAdminDraft:{id,createdAt:old.createdAt,release:qualityAnchor.release,at:qualityAnchor.at}};
    }
    if (old) {
      const v = (await db.questionVersions.where("questionId").equals(id).count()) + 1;
      await db.questionVersions.add({ questionId: id, version: v, snapshot: old, createdAt: Date.now() });
      if (data.positionIds) {
        const removedPositionIds = [...new Set([...(old.removedPositionIds || []), ...(old.positionIds || [])])]
          .filter(pid => !data.positionIds.includes(pid));
        data = { ...data, removedPositionIds };
      }
    }
    if(old&&window.Auth?.isAdmin?.()){
      const replacement=data._withdrawalReplacementId;delete data._withdrawalReplacementId;
      if(data.status==="offline"&&(old.status==="published"||old._adminWithdrawal)&&old._adminIntent?.kind!=="add"&&!old._qualityImported){
        data._adminWithdrawal={id,createdAt:old.createdAt,replacementId:replacement||null};
      }else if(data.status==="published")data._adminWithdrawal=null;
      const isOfficial=fence.questions[id]?.c===old.createdAt||old.status==="published"&&!old._qualityImported;
      if(isOfficial||data.status==="published"||old._adminIntent){
        data={...data,_adminIntent:adminIntent(old,data,isOfficial&&!old._adminIntent?"edit":"add")};
      }
    }
    await db.questions.update(id, Object.assign({}, data, { updatedAt: Date.now() }));
  };
  S.deleteQuestion = async function (id) {
    const old=await db.questions.get(id);
    if(old&&window.Auth?.isAdmin?.()&&old._adminWithdrawal)return {soft:true};
    if(old&&window.Auth?.isAdmin?.()&&(old.status==="published"||fence.questions[id]?.c===old.createdAt)&&old._adminIntent?.kind!=="add"&&!old._qualityImported){
      await db.questions.update(id,{status:"offline",_adminWithdrawal:{id,createdAt:old.createdAt,replacementId:null},_qualityAdminDraft:{id,createdAt:old.createdAt,release:qualityAnchor.release,at:qualityAnchor.at},updatedAt:Date.now()});
      return {soft:true}; // Raw private editor copy and all study/version records remain.
    }
    await db.questions.delete(id);
    await db.questionVersions.where("questionId").equals(id).delete();return {soft:false};
  };
  S.duplicateQuestion = async function (id) {
    const q = await db.questions.get(id);
    if (!q) return null;
    const now = Date.now();
    const copy = Object.assign({}, q);
    delete copy.id;delete copy._qualityAdminDraft;delete copy._adminIntent;delete copy._adminWithdrawal;
    copy.title = q.title + "（副本）";
    copy.status = "draft";
    copy.views = 0; copy.favorites = 0;
    copy.createdAt = now; copy.updatedAt = now;
    return await db.questions.add(copy);
  };
  S.versionsOf = function (id) { return db.questionVersions.where("questionId").equals(id).reverse().sortBy("version"); };
  S.restoreVersion = async function (versionId) {
    const v = await db.questionVersions.get(versionId);
    if (!v) return;
    const snap = v.snapshot;
    const { id, createdAt } = snap;
    // Restoring an older snapshot is itself an explicit edit; keep its provenance local.
    const { _adminIntent,_qualityAdminDraft,...value }=snap;
    await S.updateQuestion(v.questionId,Object.assign({},value,{id:v.questionId}));
  };

  const metaFields={categories:["parentId","name","icon","era","description","sort","depth","status"],positions:["name","direction","stage","tag","category","categoryId","description","demand","sort","status"],positionSkills:["positionId","categoryId","techName","required","stars","depth"]};
  function metaIntent(table,old,data,kind){
    if(!window.Auth?.isAdmin?.())return data;
    const marker=old?._adminMetaIntent?JSON.parse(JSON.stringify(old._adminMetaIntent)):{kind,release:qualityAnchor.release,at:qualityAnchor.at,before:{},keys:[]};
    if(marker.kind==="add")marker.keys=metaFields[table].filter(k=>Object.hasOwn(data,k)||Object.hasOwn(old||{},k));
    else for(const k of metaFields[table])if(Object.hasOwn(data,k)&&QualityFenceV2.canonical(data[k]??null)!==QualityFenceV2.canonical(old?.[k]??null)){
      if(!Object.hasOwn(marker.before,k))marker.before[k]=JSON.parse(JSON.stringify(old?.[k]??null));
      if(!marker.keys.includes(k))marker.keys.push(k);
    }
    return {...data,_adminMetaIntent:marker};
  }
  async function markMetaDelete(table,id){
    if(!window.Auth?.isAdmin?.())return;
    const old=await db[table].get(id);if(!old||old._adminMetaIntent?.kind==="add")return;
    const list=await DB.getSetting("adminMetaWithdrawV1")||[];if(!list.some(x=>x.table===table&&x.id===id))await DB.setSetting("adminMetaWithdrawV1",[...list,{table,id}]);
  }
  /* 分类 / 岗位 管理 */
  S.addCategory = async function (parentId, data) {
    const siblings = S.childrenOf(parentId);
    return await db.categories.add(metaIntent("categories",null,{
      parentId: parentId || 0, name: data.name, icon: data.icon || "📁", era: data.era || "",
      description: data.description || "", sort: siblings.length, depth: parentId ? (S.catMap.get(parentId).depth + 1) : 0, status: "active"
    },"add"));
  };
  S.updateCategory = async function (id, data) { await db.categories.update(id,metaIntent("categories",await db.categories.get(id),data,"edit")); };
  S.deleteCategory = async function (id) {
    const cnt = S.catCounts[id] || 0;
    if (cnt > 0) return { error: "hasQuestions", count: cnt };
    // 递归删子分类
    const kids = S.childrenOf(id);
    for (const k of kids) { const r = await S.deleteCategory(k.id); if (r && r.error) return r; }
    await markMetaDelete("categories",id);await db.categories.delete(id);
    return { ok: true };
  };
  S.addPosition = async function (data) {
    const categoryId = data.categoryId != null ? data.categoryId : null;
    const category = categoryId != null ? (S.catName(categoryId) || data.category || "") : (data.category || "");
    return await db.positions.add(metaIntent("positions",null,{ name: data.name, direction: data.direction || "", stage: data.stage || "未分类", tag: data.tag || "", category: category, categoryId: categoryId, description: data.description || "", demand: data.demand || "中", sort: 0, status: "active" },"add"));
  };
  S.updatePosition = async function (id, data) {
    if (data.categoryId != null) data.category = S.catName(data.categoryId) || data.category || "";
    await db.positions.update(id,metaIntent("positions",await db.positions.get(id),data,"edit"));
  };
  S.deletePosition = async function (id) { await markMetaDelete("positions",id);await db.positions.delete(id); await db.positionSkills.where("positionId").equals(id).delete(); };
  S.addPositionSkill = async function (data) { return await db.positionSkills.add(metaIntent("positionSkills",null,data,"add")); };
  S.deletePositionSkill = async function (id) { await markMetaDelete("positionSkills",id);await db.positionSkills.delete(id); };

  /* 统计 */
  S.stats = async function () {
    const qs = S.questions;
    const byDiff = {}, byType = {}, bySource = {}, byAiBand = { "0-59": 0, "60-79": 0, "80-89": 0, "90-100": 0 };
    qs.forEach(q => {
      byDiff[q.difficulty] = (byDiff[q.difficulty] || 0) + 1;
      byType[q.type] = (byType[q.type] || 0) + 1;
      bySource[q.source] = (bySource[q.source] || 0) + 1;
      const s = q.aiScore || 0;
      if (s < 60) byAiBand["0-59"]++; else if (s < 80) byAiBand["60-79"]++; else if (s < 90) byAiBand["80-89"]++; else byAiBand["90-100"]++;
    });
    // 分类题目数分布（仅一级）
    const byCat = {};
    S.childrenOf(0).forEach(c => { byCat[c.name] = S.catCounts[c.id] || 0; });
    // 岗位题目数 top
    const byPos = {};
    qs.forEach(q => (q.positionNames || []).forEach(n => byPos[n] = (byPos[n] || 0) + 1));
    // 不足/空分类
    const insufficient = [], empty = [];
    S.childrenOf(0).forEach(c => {
      const n = S.catCounts[c.id] || 0;
      if (n === 0) empty.push(c.name); else if (n < 5) insufficient.push({ name: c.name, count: n });
    });
    const aiLogs = await db.aiGenerateLogs.orderBy("createdAt").reverse().limit(10).toArray();
    const importLogs = await db.importLogs.orderBy("createdAt").reverse().limit(10).toArray();
    const recent = qs.slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(0, 10);
    const topFav = qs.slice().sort((a, b) => (b.favorites || 0) - (a.favorites || 0)).slice(0, 10);
    return {
      total: qs.length, published: qs.filter(q => q.status === "published").length,
      draft: qs.filter(q => q.status === "draft").length, offline: qs.filter(q => q.status === "offline").length,
      ai: qs.filter(q => q.source === "ai").length, manual: qs.filter(q => q.source === "manual").length,
      import: qs.filter(q => q.source === "import").length,
      categories: S.categories.length, positions: S.positions.length,
      byDiff, byType, bySource, byAiBand, byCat, byPos, insufficient, empty, aiLogs, importLogs, recent, topFav
    };
  };

  /* 备份日志 */
  S.logAI = async function (rec) { await db.aiGenerateLogs.add(Object.assign({ createdAt: Date.now() }, rec)); };
  S.logImport = async function (rec) { await db.importLogs.add(Object.assign({ createdAt: Date.now() }, rec)); };

  window.Services = S;
})();
