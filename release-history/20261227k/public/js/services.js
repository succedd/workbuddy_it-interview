/* =========================================================================
 *  services.js  —  业务查询 / 题目增删改 / 版本 / 收藏历史 / 统计
 * ========================================================================= */
(function () {
  "use strict";
  const S = {};
  const db = DB.db;
  const qualityPolicy = /*PUBLIC_QUESTION_CACHE_FENCE*/{"version":131,"at":1798357328194,"questions":{"2":{"keys":["answer","source"],"sha256":"cf8fc77d4dd7b96c1dabe1990851e4ef88c8670ee9a263a1776b0389a33a6f02","c":1787402858021},"3":{"keys":["answer","source"],"sha256":"b3592dbfe6b4716df7e778afbd46c787a887c6cb8c47779e35faa1d804b44b54","c":1787402858021},"5":{"keys":["aiScore","answer","source"],"sha256":"4220824064c575f6741542de91b37d1e0a124b5f38e2d3550aa159a0d4e066b9","c":1787402858021},"6":{"keys":["answer","source"],"sha256":"f44e92548fbb1e651b6bed284bf5fc3edab378217b7937a6b57477ed1df274bb","c":1787402858021},"7":{"keys":["answer","source"],"sha256":"9db5ad84cb9ff464db5fb503b7280dc73a5701cfe4f8029edf9a4e455eafc71a","c":1787402858021},"8":{"keys":["answer","source"],"sha256":"6762d65389f5c15d7e01298fdd0e0f47842843a63ecec0a1ab13835989d9f221","c":1787402858021},"9":{"keys":["answer","source"],"sha256":"86309a068cbfa0d92dbc155babd94fa341bced179a0b24bf83199071c4d6b5be","c":1787402858021},"10":{"keys":["answer","source"],"sha256":"d3cd7e7508d333141faa429e517d27b034bf5cc7a8cfb787501e143667e00ed2","c":1787402858021},"12":{"keys":["aiScore","answer","source"],"sha256":"1b2af83ebae78643f3bfd103f59c3de5bfc8be9ec3b5238ae23d8b1aafb26b5e","c":1787402858021},"13":{"keys":["answer","source"],"sha256":"5eeb6d06c4c69f4dbb7bcd0b7d0fd90f437e8d22c7bca642800300755777e4d9","c":1787402858021},"14":{"keys":["answer","source"],"sha256":"13824744d0c0c780f7f1ce50de6d224ae410ed9513bb7ebbf59fa016b2cbbc08","c":1787402858021},"15":{"keys":["answer","source"],"sha256":"e8ba5427415fecd7cdf639ceb536cde003ebf8c8a12c135a0f3cb272adafabd5","c":1787402858021},"16":{"keys":["answer","source"],"sha256":"4fc546b21bb0b977cccafad2ffc99f97b91096bbf8870b9eff328dc23f2cba2a","c":1787402858021},"17":{"keys":["answer","body","source","title"],"sha256":"bd08ea1baeb9a1e4bd51a73f8b6222acd184875a8adc54c0b2ec3775eb235abd","title":"JavaScript 闭包为何能让两个计数器各自记住状态？","c":1787402858021},"18":{"keys":["answer","source"],"sha256":"9e2a254c08c765ec12a11c904aeddd62499f13f05d51319fadd2e22f9894c74a","c":1787402858021},"19":{"keys":["answer","source"],"sha256":"41e8af77f77dcaf24ef28d2e0555834e855d7de707721e7333bcdbf34e7bb4cd","c":1787402858021},"20":{"keys":["answer","source"],"sha256":"1ea045057deacec13ab4f0bce73196f41d3c2df29f1c4d644877f55dbf4895a2","c":1787402858021},"21":{"keys":["answer","source"],"sha256":"8874ea6feba0251f73435eb62e20200e3515ad8e10fe9ca170bae501dc06cf01","c":1787402858021},"22":{"keys":["answer","source"],"sha256":"74b5bfb6c9b347b638fdfd7bea15bcf23567b59c58456ee93bfad1b64c3423ad","c":1787402858021},"23":{"keys":["answer","source"],"sha256":"fbfb29885780c0f0630eeea8ea3669de79c55c48bb0dfdea437a8e33c44e4ca7","c":1787402858021},"24":{"keys":["answer","source"],"sha256":"42b6b5c727cd94a102e92bcd851cd19adb511660226dc4c87ddcbdad90c2a338","c":1787402858021},"25":{"keys":["answer","source"],"sha256":"323a8b3cdf6cc627cb6893092c22208dedcd4e5d49dcc9df8428423a007dd89c","c":1787402858021},"26":{"keys":["answer","source"],"sha256":"ea1d32efd0b67f2de60646dada360d6280583e0f61c62a9044d2ec23a826ed60","c":1787402858021},"27":{"keys":["answer","source"],"sha256":"21ba1ad96bd936718106768745c32220e7a04fd39c688811e395637e8464aae3","c":1787402858021},"28":{"keys":["answer","source"],"sha256":"dd19471647a1a04dee2c0d2ed4483d3dedc5745a46775bc531de468c60ab052e","c":1787402858021},"29":{"keys":["answer","source"],"sha256":"4bd80d9549a460957de9b65573101ef8c593e3541984f032f7882244787f6dbe","c":1787402858021},"30":{"keys":["answer","source"],"sha256":"65f1bd075c75df0f5c6028e0fd722aad51c0b6b2a401b7561cde484b11389949","c":1787402858021},"31":{"keys":["answer","source"],"sha256":"98683050c0bb7191fb8ba131d72cfce489a0508879b5034080aaeb05f0529c16","c":1787402858021},"32":{"keys":["answer","source"],"sha256":"09e881b5e428a39e5d998d38841accc7288c29d9825d4ed47c6dd16baf64f2bf","c":1787402858021},"33":{"keys":["answer","source"],"sha256":"503fc84afa0f1e4fb5ee8b982be593cb4ec4b5f93fe6822b56cb146bf0ddd5f0","c":1787402858021},"34":{"keys":["aiScore","answer","source"],"sha256":"5aca147d9f03603cd415b46f737281ce5ad00da6af7777c5251f6cf5eb7f31f9","c":1787402858021},"35":{"keys":["answer","source"],"sha256":"06f9cbdd735ec1be4b086054d4cf73b79425a765f8992eddca4d79899fe23a9c","c":1787402858021},"38":{"keys":["answer","source"],"sha256":"2a26ce94d2038e03b78cc23707d2db990577043dcd24cb874427414c5dd4a984","c":1787402858021},"40":{"keys":["answer","source"],"sha256":"a2f0a759fbb68d36299a3a7ec0df45e59708e4d0a4b88ac820169645e380038e","c":1787402858021},"44":{"keys":["aiScore","answer","source"],"sha256":"36b56025695283eea0c9a61323baaa21a46d90bc4ebdcc8e28d87f8c384c862d","c":1787402858021},"45":{"keys":["answer","source"],"sha256":"e209dd39adde87de14f28dbc22e6ca80bd508f3522910cf3affa2d56bc8ff7bd","c":1787402858021},"46":{"keys":["answer","source"],"sha256":"9820cf64167ae086dfafcedaad328e99b9ca49e8a8a43b3dfe12abdbc3787be3","c":1787402858021},"47":{"keys":["answer","source"],"sha256":"6dc8895da844cdbc14a9985be799680508db1f74d4ebefa38169d76a62a5d9a7","c":1787402858021},"48":{"keys":["answer","source"],"sha256":"cbe8c4f4f7d454dfd291a43232011a331c137df21ad576887c2ce6892d325138","c":1787402858021},"49":{"keys":["aiScore","answer","source"],"sha256":"f156950cca19b64fd53f9c3508d092b6de4c5272273eb497c6939befa0d83c2c","c":1787402858021},"50":{"keys":["answer","source"],"sha256":"0bd4373c9799cc0d73744cafcff6c44ccf4845d40098ca476bd1e8375b5d8732","c":1787402858021},"51":{"keys":["answer","source"],"sha256":"7d6928a63edb01511c383c84db3d354d446218957d4942726b5f0d29d5eeefc6","c":1787402858021},"52":{"keys":["answer","source"],"sha256":"77d13db8a913c31f270140617d85f5878689768c1f204b4c95e69af9690fcd15","c":1787402858021},"53":{"keys":["answer","source"],"sha256":"1c1355c7d262e2adb5653bf30dad0ca55f5c3ca5495d833e442a7557933a7ef7","c":1787402858021},"54":{"keys":["answer","source"],"sha256":"59ef83c5c122925708a682188662ad94b4dff9703988a8dc3a44ee3fa4e0c6fd","c":1787402858021},"55":{"keys":["answer","source"],"sha256":"17034e0174c025dca15c288632525859667b4af356e604ad8940026b78dd06fc","c":1787402858021},"57":{"keys":["answer","source"],"sha256":"dd070d3ba4f339e73938c8a4598a69cbbcdcd6460dc5196726a3f84a4655d968","c":1787402858021},"58":{"keys":["answer","source"],"sha256":"04c8e521f7e3e93dd9b5c5cdd3c329c264b2d130cfd519628f4f6432418f771f","c":1787402858021},"59":{"keys":["answer","source"],"sha256":"9a979b2bf932117b30797eb689e998faa8ef52ef472aedbb89e8b5a6e6e6eef0","c":1787402858021},"60":{"keys":["answer","source"],"sha256":"1e997c8141aff1648abcdbce7447d67dfb35aca565f45afbac1b5fc80f507d5e","c":1787402858021},"61":{"keys":["answer","source"],"sha256":"47afb79849651b3bc5c052e45b1bc405eb17d43b826d279237a6e4c9a5aa3f7d","c":1787402858021},"62":{"keys":["answer","source"],"sha256":"93e984f3193370b8f09d2ead384ea6708ba2fc0df6714ff67f6bb9191a587eb4","c":1787402858021},"63":{"keys":["answer","source"],"sha256":"63364b167bad1ff56260dbcddc346093ba929fc9b69586bce40616fa70a0ed1d","c":1787402858021},"64":{"keys":["answer","source"],"sha256":"0626aa593732bdbd999c90f7fee1526fa3628287804a69f9180425ce679e2977","c":1787402858021},"66":{"keys":["answer","source"],"sha256":"ecbe86a06931d37e4938854ff728ba098a9e214cdbd29286deb3cb8ebc166261","c":1787402858021},"67":{"keys":["answer","source"],"sha256":"92da25ea26e1270e5490b28daa55c5a609a704f405e469ad3dacfc4c40ef9248","c":1787402858021},"68":{"keys":["answer","source"],"sha256":"04f6925bef8786eaa91561aa2fa61a67108bd4199744a462a878f9dd6d12f041","c":1787402858021},"69":{"keys":["answer","source"],"sha256":"e1e425c4c91b724fa96138b0a2f60af32fbbbfb5f5307a854becae844b9c455d","c":1787402858021},"70":{"keys":["answer","source"],"sha256":"a2f669f247806a846a142e936ef0f29d90cbe886096ffa1b4c6c8eacc31083ad","c":1787402858021},"71":{"keys":["answer","source"],"sha256":"c593d1df1c3d785b0c3258f74bf9bdeafe19b66fad526f649976fdee8ccd31bb","c":1787402858021},"72":{"keys":["answer","source"],"sha256":"22ddcedad927d49b16fb2dc5e8c9b775631bb0be690c891674b8f7962eb31d87","c":1787402858021},"73":{"keys":["answer","source"],"sha256":"fb8d05c13b32be001f11608d53a30b3c50a9cda16452358d91f3ea1e91029f43","c":1787402858021},"74":{"keys":["answer","source"],"sha256":"ed8041721f4bb37bb49335651ceef6cdd75e0e036bac1fb2b11fecb4fd953e67","c":1787402858021},"75":{"keys":["answer","source"],"sha256":"49ff48c77f2f44abb0fd564903dc5c6fbc3b57e2c48e8b6967f3fcabe1a399e3","c":1787402858021},"76":{"keys":["answer","source"],"sha256":"2887a63a484669455aeb84079c2b2d3a5dd10745b69025f5c586876779f21646","c":1787402858021},"77":{"keys":["aiScore","answer","source"],"sha256":"911f44aeb900eb89a1a828193f53cd28b83fd21ba040251c3b5cfe67b1085e5c","c":1787402858021},"78":{"keys":["answer","source"],"sha256":"2b401fd713e6c3ec5e2152905d3c2da2e99364c5cb72609abaa017f14a3559f8","c":1787402858021},"79":{"keys":["aiScore","answer","source"],"sha256":"6c97a20078de8efebfaf2ea97aedc0ba0a2ba9f8f6df938aa9f5437f0b3ef38b","c":1787402858021},"80":{"keys":["answer","source"],"sha256":"4a5dbc81ad020647a20eb29c84ee12fe576a848dcd83b0d247eafbdacc0640fb","c":1787402858021},"81":{"keys":["answer","source"],"sha256":"f6f28a318de2cf5a59d063d6fa511cdbab4d617a150463e74b7280bd488a5c40","c":1787402858021},"82":{"keys":["answer","source"],"sha256":"1cdab84f16c8a4c21c23f243c88ff77d2260e06215ab36374ce83bf547e83bcf","c":1787402858021},"83":{"keys":["answer","source"],"sha256":"c439e769020629b8f435419cba148e11cd85850fe82c372b8cf37126489c8e42","c":1787402858021},"84":{"keys":["answer","source"],"sha256":"7b1e26886402253781cfefdce18147cb1fe6d75844e7de73902868f02bab33cb","c":1787402858021},"85":{"keys":["answer","source"],"sha256":"0d7d8460041fe663f994a6663d1e6c8ccdb188196929d301dfb2013f9f88b0b1","c":1787402858021},"86":{"keys":["aiScore","answer","source"],"sha256":"61769dc42f633beb511c3d44d26f542ff48d52be06faec134c01fb509a53f525","c":1787402858021},"87":{"keys":["aiScore","answer","source"],"sha256":"4b390bb185c19c0591b7525cf777eef2759134f3271f1800a1485c1b4c296638","c":1787402858021},"88":{"keys":["answer","source"],"sha256":"836b59ae6e21f1000472463dae137648215e1c09996df6a12d3f1ce2bd2bb0ca","c":1787402858021},"89":{"keys":["answer","source"],"sha256":"cf049bd8875f566bbcbff0ce8a8e47002abc840a0815137bd87f454d7bff2151","c":1787402858021},"92":{"keys":["answer"],"sha256":"4aa436e1ce028ded5dd6ca55fc2738ed102dca9bc1bb2bb9fb0c798eeb8a3227","c":1787402858021},"93":{"keys":["answer","source"],"sha256":"9fc56b86a5fa9a8c96afe2ca45f938476689c59d4e3574602c9bb01e92eda5cf","c":1787402858021},"95":{"keys":["answer"],"sha256":"7344673eda2d23ce9fc7b735cb34d170adbe68349e47cba206d188883d3a6938","c":1787402858021},"96":{"keys":["answer"],"sha256":"04a92d2eae41357f415d33361bc6c2c4fbf7eae30eeb8a3893ed1fc06361edcc","c":1787402858021},"97":{"keys":["answer","source"],"sha256":"1c0deb7a5e92a2f36b260743d371f735241b328c23dff5355340e5f45e13f483","c":1787402858021},"98":{"keys":["answer"],"sha256":"a9506bd415a59a4f3db2980ecb63841f419ca3ce1bb019a15d7da87ea165b12d","c":1787402858021},"99":{"keys":["answer"],"sha256":"8349246b1ca557d1041b8b6139777cee02f4a13c7c1a1769afbcf14fa0c39a47","c":1787402858021},"106":{"keys":["answer","source"],"sha256":"7996fd2aa75164f0070bb96b85cb0d6581d5861396534935b7711ad28070e32f","c":1785488722338},"130":{"keys":["answer","source"],"sha256":"851797119de2a3e0aa5cf21056a254afa13a86911f2ebf97d9e0667330c85028","c":1786479786332},"133":{"keys":["answer","source"],"sha256":"3e60fe3d8629c4588c7250fe738c3e4d36beba29bae412077c4a0a36c2e18a42","c":1785015033814},"135":{"keys":["answer","source"],"sha256":"10990f99b8a0df843a585d7794fa06816c5e1c56141b0332719b8c1eab385489","c":1786318260124},"143":{"keys":["answer","source"],"sha256":"945d133ed8ddf5728ec858f25b66e36355d3c69a94e2fdc49eb0021f63fa4abb","c":1785529351826},"146":{"keys":["answer"],"sha256":"0f186df358d8814b6aabb221b17ca096e8550411524a211467c6b7449a9031cd","c":1785665336879},"147":{"keys":["answer"],"sha256":"de1c48a740ec724867263e719c282d3efae1c2bbc63f489799a4d8deb6989bf0","c":1785485207483},"153":{"keys":["answer","source"],"sha256":"d9ca12b3f3c85aba2d1cd3a21e587e7530a5be63cd8a5d52c114ba636a267d7a","c":1786599104566},"160":{"keys":["answer","source"],"sha256":"3ab03073500a6b03312c7be4d81fe9d8718742cd566791fd432c32312af65497","c":1784847791801},"166":{"keys":["answer","source"],"sha256":"2d9d1fcff58b6916620c6c2ae6a3cc14c91c9b08338874a14571ce0599c10152","c":1786550970978},"173":{"keys":["answer","source"],"sha256":"284c9f91a259cd4c7f2c9b942fbcb1d2b60dfc7a1fba016de385cca642c77396","c":1786925636773},"185":{"keys":["answer","source"],"sha256":"3f0cb7089b105a867eee046117580f7969d44c1492d3997cb44eebf6c0dc3522","c":1786996368879},"186":{"keys":["answer","source"],"sha256":"523f2921f9d7654995c73bca56fc55aea9ccb1dfefa54450509acfe61329f832","c":1786028278182},"191":{"keys":["answer","source"],"sha256":"b76740444dd798953745989667bd28878825b0ad2a0a81c32b6b8d18e07ad1cc","c":1786889578271},"192":{"keys":["answer","source"],"sha256":"9ad9c9735824501218b53ba26d9deadf84205e925d73c0e2399d1226c787ea2d","c":1786398432566},"193":{"keys":["answer"],"sha256":"caf8c056c664048b259799dccea0a639997d6ea0caaf16a1351b822bcbdffb81","c":1784859136542},"194":{"keys":["answer"],"sha256":"ab321568643b2301cc08d528358e848ecd75362d385fdc7d1fee3ea246a7574f","c":1786271185676},"196":{"keys":["answer"],"sha256":"ac31bdc3d8ba42271dd6562dc18664d57798fd15fdb9883f39ca8461574851e6","c":1787027602866},"199":{"keys":["answer","source"],"sha256":"8f362741edf8cac83428eab947dc4b9dc9bd23f309f410d797563d884e4a2c48","c":1787447817982},"200":{"keys":["answer","source"],"sha256":"ac0ce273a8a6c37abf06813e90b39dbcfce764df104a94527f463334c244612a","c":1787447817982},"201":{"keys":["answer","source"],"sha256":"c8a55800e2c4d51ec1a3555381336a9f77418644afe06b7467ebdab7f96433f5","c":1787447817982},"202":{"keys":["answer","source"],"sha256":"de2f0cae9526b8323614035067e605cc74575dc35ec1fb7ef05f12575f29a07b","c":1787447817982},"203":{"keys":["answer","body","source","title"],"sha256":"df92b10ffec013944cf8651f8efa1e7512c21dbd209299fb5ad94cb8446c946e","title":"大客户服务器重启、维修与内部资源平台（如 EVA）操作如何管控风险并汇总故障？","c":1787447817982},"204":{"keys":["answer","source"],"sha256":"ed62dfd371a0121af72e1780ffa98fcf103f919bb2307cb4b66adb524df4da75","c":1787447817982},"205":{"keys":["answer","source"],"sha256":"1e28f2cfee874d40e48e6ba0551b3e5f69d2c876f643cc1045db1d59284a8179","c":1787447817982},"206":{"keys":["answer","source"],"sha256":"964e2d93d7a0621270c2f3226383f65ce769b32aedc3b328914142554c346659","c":1787447817982},"207":{"keys":["answer","source"],"sha256":"7981b2108150a5a01837f08e5bbb29e0d1bbdbfbe772963f33982b6316f81668","c":1787447817982},"208":{"keys":["answer","source"],"sha256":"28f5fb72330f5a5dc5e9fea4e7eb2f1a9767001e7b9d90dde973808db166646b","c":1787447817982},"209":{"keys":["answer","body","source"],"sha256":"0c624c8c2cd5b5df50605ed5a4b2af8da2ce5428857c81ffb62e345658732c46","c":1787447817982},"210":{"keys":["answer","body","source"],"sha256":"78c57e6a0d8844cfcf3a63662bc22386fdf03b7594a4e725c0066ebcacf502fd","c":1787447817982},"211":{"keys":["answer","source"],"sha256":"437ee1429a9ee94171ad06d21b7141dcb6199fd9c196b8506cb88894297c5ca9","c":1787447817982},"212":{"keys":["answer","source"],"sha256":"132e2ea0242fa21a14e3d6721e630eeeacce1670969cb11cbf35953940da3ad9","c":1787447817982},"213":{"keys":["answer","source"],"sha256":"b4ce53fedb20409d06eadbea214d2485572e33c267c1daa350a7415a019264ee","c":1787447817982},"214":{"keys":["answer","source"],"sha256":"341ff6c633a667485b42eabef3475d086ffe8a37809e8b8da74f0b4e47ed119c","c":1787447817982},"215":{"keys":["answer","source"],"sha256":"3c00aa152b482ddf5a3ddfea52086aa988521bb740df782c51edc31fac3f4733","c":1787447817982},"216":{"keys":["answer","source"],"sha256":"8f2cfcaa56b51489d7854da55c8f8d4c864ef9d3a128ea0d08431b14c70b4fcb","c":1787447817982},"217":{"keys":["answer","source"],"sha256":"5a5adc943d7159b1060b2ec2abcce1b5686b182299ae6e362adc64708bb5d2ae","c":1787447817982},"218":{"keys":["answer","source"],"sha256":"f7baec09fc883333e8300f9645b00d413aff7665c77572ab0a41512f01051f51","c":1787447817982},"219":{"keys":["answer","source"],"sha256":"25e9a2be3076d7ceb61598373023ca2e2fb2a3ddfa745c3631c23417da0827da","c":1787447817982},"220":{"keys":["answer","source"],"sha256":"b638d2b7f7e23782fcfe3395de45a4d96b9485159328f85f6f707e9083428b60","c":1787447817982},"221":{"keys":["answer"],"sha256":"69a10cf60d7c5b4368ceb23b15cc14b8e17a2e18ba9c03a040c01460f2e579d1","c":1787447817982},"222":{"keys":["answer","title"],"sha256":"f76a395785dabece27d586e11164a51a5b28ada91a5aab75d4062f05a00b93cf","title":"为什么选择公有云售后技术支持岗位？","c":1787447817982},"223":{"keys":["answer"],"sha256":"9ea81dc20c1bbd9e9cd6f7ac9cf7f34cb4ee8504d96bee985842390c453ba010","c":1787447817982},"224":{"keys":["answer","source"],"sha256":"22bd42684b59b9f7094f31974c77adeb35720ccf9d1b258d66ecb346118e25f5","c":1787447817982},"225":{"keys":["answer","source"],"sha256":"f4cfaa4553c9822c4c0326702192c4483fb9df39624d0cf0dc739feda7165499","c":1787447817982},"226":{"keys":["answer","source"],"sha256":"9de70878f6365f7cb6d63a6c1d7519ad30e9679caed27d46e47f03892e485f66","c":1787562245325},"227":{"keys":["answer","body","source"],"sha256":"45e0b9ea28598935da42bd7b633ddab6042cc831bd32a436cd7b2cd04d36249e","c":1787634327539},"228":{"keys":["answer"],"sha256":"d500e9e73ced0a67215473ed49fae387ab4625eb712c32e3848e67a8a80f1d47","c":1787635266587},"229":{"keys":["answer","source"],"sha256":"cbb03dc0de7e207ae95903568e684dc168ba25f81afe3d006c919db3d5105f60","c":1787638021198},"230":{"keys":["answer","source"],"sha256":"d7571137ffc63fe346afbb3e43874956961ac6cb74e24e30dade74263b3892c1","c":1787641202569},"231":{"keys":["answer","source"],"sha256":"7d0365e78509e40f94c8f9cfd74c184cea1d8895e371c10fe522c9fad59258b3","c":1787641421007},"232":{"keys":["answer"],"sha256":"d42e4f400d45e8a119057a7340fb43f74249f94192aebaef6447ac92a67a338f","c":1787641634078},"233":{"keys":["answer"],"sha256":"d638246f707c5a3086f6f68fd32fd7432521ecb29235f56a36457df27b30ee8f","c":1787641737942},"234":{"keys":["answer"],"sha256":"fdf5cc1250ed61eb6f823f945324c5625938265db29ff8776b27aecf1c4b25ae","c":1787641823781},"235":{"keys":["answer"],"sha256":"2733bf01f65557c21c2726f0529d24e7c48bbc59c96aea448ec9b0f139d5998a","c":1787641922871},"236":{"keys":["answer","body","title"],"sha256":"852f3b009b2378735da529e273a531910c6f74f69b9aae85f890f99412c09120","title":"客户提出的扩容数量远超估算，该怎么处理？","c":1787642001713},"237":{"keys":["answer"],"sha256":"393f07c3f2bb307b70e0cbc8ab2f44d1f6fb1ccaa5134f131f815f35bf414238","c":1787642072761},"238":{"keys":["answer"],"sha256":"85ca669d6ec2daeecae122f973df65768da0296b9b0d0787a4460bebb6ab290b","c":1787642153617},"239":{"keys":["answer","body","source","title"],"sha256":"12a10ed4cb5e0e9c19943c606a64c26467355aea608be5c26ec85eb86f239c95","title":"技术岗位面试如何准备与表达？","c":1787642234475},"265":{"keys":["answer","source","title"],"sha256":"1a99a3910d84d13f086ba2862265621dac69950e46c2f32f4b9b7a5e035c7947","title":"为什么框架不断变化，计算机基础仍值得长期学习？","c":1788080334026},"266":{"keys":["answer","source"],"sha256":"1f6ad78951c13d0393b1043225c7c6742c802bd4bb91e4d5ba9913a680892352","c":1788080334026},"267":{"keys":["answer","source"],"sha256":"0950ac70b3f326f38de1c195acc63512bc6aa46642e37820d34a50ca78fdccdb","c":1788080334026},"268":{"keys":["answer"],"sha256":"cb58ddf4707f11f608d5ebbeab30c1643261ea0f95c1587960ab5f8546af8d17","c":1788080334026},"269":{"keys":["answer","source"],"sha256":"0f1999f83cdc576a36e01cf314ade2a82bdcfb7e7bba74325382a740386caf4d","c":1788080334026},"270":{"keys":["answer","source"],"sha256":"1950091e178a9acb7db22639b39397b3e117cb5805df6817c41a555656a90880","c":1788080334026},"271":{"keys":["answer","source"],"sha256":"30baa78a10ff5898a3070ad147ff0a9ee5bb6f176b48437a872d0eec046f7e59","c":1788080334026},"272":{"keys":["answer"],"sha256":"d5e7cd362e2f48b9b13ed6ee55038720e763340a28ec28651374e5d594de6ca0","c":1788080334026},"273":{"keys":["answer","source"],"sha256":"104029e6893bb4b7bb030010696f0e671590b93473934d206aa141e94ff2d543","c":1788080334026},"274":{"keys":["answer","source","title"],"sha256":"7bcbce10ed186377d0e149896c31e3525009e9a239fbf7134a913d4935d20245","title":"关系模型与 SQL 的声明式查询有哪些长期价值？","c":1788080334026},"275":{"keys":["answer","body","source"],"sha256":"af40a40d6fccf62218b10f44b1b9a3232cf011f6dbaf32e4a1d28aea450f966c","c":1788080334026},"276":{"keys":["answer","source"],"sha256":"6147a5df237443c776607d7a2ed5c751d069c19217fd7945b6eb7c46bde8ec09","c":1788080334026},"277":{"keys":["answer","source"],"sha256":"58be61c81036a0cb6f526c0b12c272f0b2549b59ef7a9d02c2dac5cf30430d64","c":1788080334026},"278":{"keys":["answer","body","source","title"],"sha256":"45e8f6f5aadb46085638930560d932c7a580325eb4fbf27756d016dfb5b52b6d","title":"运维【本质】Linux 为什么适合许多服务器工作负载？重新设计服务器操作系统时，哪些值得借鉴？","c":1788080334026},"279":{"keys":["answer","source"],"sha256":"79e264b0d9808fc5042fa0510f0466821ec5e4d2067e2bbc94a1673a36bef02b","c":1788080334026},"280":{"keys":["answer","body","source","title"],"sha256":"aa450fca89de07c6a269d1c4c21b1c4f06a349509f61fe20bd2c6f6fb9330f0f","title":"运维【演化】为什么规模扩大时经常采用自动化、DevOps与云原生？人工运维的边界和选型依据是什么？","c":1788080334026},"281":{"keys":["answer","body","source","title"],"sha256":"116beeff4b56c13bda247b86318b26c38f9ae90f85cb68bab9f09572784d82aa","title":"网络【诞生】网络协议为何普遍采用分层与标准化？二者分别解决什么问题？","c":1788080334026},"282":{"keys":["answer","source"],"sha256":"f00704ce86d53b0f7db8f6fc75afca00cfc0900db6348e17999a5413098bd2a9","c":1788080334026},"283":{"keys":["answer","source","title"],"sha256":"d4da134e193f1b465f25724454f9e63675028d8d2af34a78b6a150094d2c895d","title":"网络【边界】HTTP/1.1、HTTP/2、HTTP/3分别解决哪些传输问题？队头阻塞有什么区别？","c":1788080334026},"284":{"keys":["answer","body","source"],"sha256":"42b8a9394e1b1f116add2979bb490bee0369be3ae6ce10c8dea82fd50b108eb2","c":1788080334026},"285":{"keys":["answer","body","source"],"sha256":"6798af24f69d68be4d6e483adb07414d2389318bbe7b24af8c257ee6d267be15","c":1788080334026},"286":{"keys":["answer","source"],"sha256":"b9d6c75cce4c570744c7516dedd0078518816e9be30b4d318ca3dcba4f750b98","c":1788080334026},"287":{"keys":["answer","source"],"sha256":"c5a93d71ce15abf106d02e18e5a4da4d6ac8d65a06c9acee4594c265a3da0931","c":1788080334026},"288":{"keys":["answer","body","source","title"],"sha256":"3da6502fe3abd8725601b53197610d77d22ab6d760d812b4bd04f22a211bf425","title":"前端框架【演化】SPA、SSR、SSG与微前端各解决哪些问题？它们如何兼容与取舍？","c":1788080334026},"289":{"keys":["answer","source"],"sha256":"2b20e4aecc7afe047abe1512abfae0c66e3e0821b324520c5252fe485b608f5a","c":1788080334026},"290":{"keys":["answer","source"],"sha256":"3bbcc4e06b85c7f12ab1967904babd52850cdbde1dcb0f4ce5aa9e31a8abb73a","c":1788080334026},"291":{"keys":["answer","source","title"],"sha256":"718b0bb352c53d62ebba08d15884b8d948c455adfd4f4b7eb4c0ec634153d195","title":"后端框架【本质】REST架构风格和GraphQL分别解决什么问题？如何选型？","c":1788080334026},"292":{"keys":["answer","body","source"],"sha256":"231a2f3629bf1f655fde9645018d22bc8695c9ee8602039c5eb521350a1bbc71","c":1788080334026},"293":{"keys":["answer","source"],"sha256":"21aac0a51f08a665463889c8696a55043a9301bb468a6a180249ddc87d0da012","c":1788080334026},"294":{"keys":["answer"],"sha256":"3567fd225d5ab073fc9152e177beb4181c3bf50b676caef494e70ea7d977c684","c":1788080334026},"295":{"keys":["answer","source"],"sha256":"b873165511bb80f109c9c909b7f1f5173b784f4608ce0d4cdff8057b470d842f","c":1788080334026},"296":{"keys":["answer","source"],"sha256":"8f00926fe4fa6e5837d0ea224cfbdef3f97b37900ed60aa142cba21d23175192","c":1788080334026},"297":{"keys":["answer","body","source"],"sha256":"0437ea8b4dc4781715f00a2e59ed251308047925ac9e47761e01be49b29b9546","c":1788080334026},"298":{"keys":["answer","source"],"sha256":"44cd42b030d4e5668e6810063fbfb8fc83869dad82cf96f1a87c554c79e64f54","c":1788080334026},"299":{"keys":["answer","source"],"sha256":"ea83c7bc12a82761f8c94ff555c5f43d59e1bd81dc9f3812060520aad4ce742a","c":1788080334026},"300":{"keys":["answer","source"],"sha256":"4ab93275fc7e0a8cda01b13f9c2300a8980e8e1f0f905d722d9f03c2ed248054","c":1788080334026},"301":{"keys":["answer","body","source","title"],"sha256":"e312d81d76cf7898f06a6f019bacbb2b7b557077af1089e22ad600ee21dc0463","title":"分布式【诞生】什么时候需要分布式？与单体相比有哪些新的成本？","c":1788080334026},"302":{"keys":["answer","source"],"sha256":"0287ccb163af0a93b2775e1a74658577c4cbad10de2d69d20f17adf76896058c","c":1788080334026},"303":{"keys":["answer","body","source"],"sha256":"0631d5439a2ce84fddb244215bbbabe34f96bdf5bc1c60e0be19e4170dcd152c","c":1788080334026},"304":{"keys":["answer","source"],"sha256":"2a0f558fad3f03dc778ed0aea2293d2edabcab54aae33b357fcef9b0afb76e8e","c":1788080334026},"305":{"keys":["answer","source"],"sha256":"373a391fe7e96d0a497441411ecda4eb826ac9bc3c000ad07f619226e0996c5f","c":1788080334026},"306":{"keys":["answer","source"],"sha256":"46e0f3c435c9794ea7ede80f1e537dd35fa468f73725b7b9ac1256bced6e8d1f","c":1788080334026},"307":{"keys":["answer","source"],"sha256":"b4c4b6838d14cc486666a184e07902b92a3136fd69b164e262938923c6e619c9","c":1788080334026},"308":{"keys":["answer","source"],"sha256":"026de60f68d1c8ffe469b2ed4630b6b8b2fc449619f8d2aea389b98dbd715720","c":1788080334026},"309":{"keys":["answer","source"],"sha256":"f5ec32e7536fcaabbb118b0793cbe89f6b0f1607760a41dd3a921316fbca49cf","c":1788080334026},"310":{"keys":["answer","body","source","title"],"sha256":"d0ed92cc83d1f1763cc0d415a45fa376b4a35902ea1b39db49495ad1f2b8c0e9","title":"大数据【本质】MapReduce、Spark、Flink 分别如何处理数据？怎样选型？","c":1788080334026},"311":{"keys":["answer","source"],"sha256":"d589da98d7aea0ee25e338b7a3f2a8ce2d5e3dc99517f1985c5db77af5d88e9d","c":1788080334026},"312":{"keys":["answer","source"],"sha256":"c856c3be25969fcc6e52050326e0968db656a18c9481b5befd5266a5f01ec820","c":1788080334026},"313":{"keys":["answer","source"],"sha256":"350265ff35b0f997305fbcf4b3264ccc7b45d972a820e163e32ed6e143467303","c":1788080334026},"314":{"keys":["answer","body","source"],"sha256":"831c492c1f853f2a88a7858f7e7825171d420afab2d0c2ac0ef222e3aee2b75f","c":1788080334026},"315":{"keys":["answer","source"],"sha256":"f2212562efacef4b20623d8f63dd35977640adfc3b0fb49f85e4b357b814321a","c":1788080334026},"316":{"keys":["answer","source"],"sha256":"574087995684dab3df3d0f9baf1a90c0d00002af6fdbe7970c10be04a1f30dac","c":1788080334026},"317":{"keys":["answer","source"],"sha256":"616be6f7a70797ebb5994d0efc3f96bb77c2a3427513f1b9d98d8b1254ecfe6e","c":1788080334026},"318":{"keys":["answer","source"],"sha256":"4d26327d25dd1956bb08d30201d5e898592e40fc4a0a2cd03086dd3748f7cd78","c":1788080334026},"319":{"keys":["answer","body","source"],"sha256":"24f24eafab763101732f78509fbf955afa0da51f0e79f9525fde0a3431145a36","c":1788080334026},"320":{"keys":["answer","source"],"sha256":"ebf81b7b273f732234b7db21ca31e13846ad7fbd8b738dfa5706b73e332d7c09","c":1788080334026},"321":{"keys":["answer","body","source"],"sha256":"2ded2d3c3c8a3f0053866f940765fea625247cd724bed99505d6bd69c77f5f48","c":1788080334026},"322":{"keys":["answer","body","source"],"sha256":"234dd310b3e76bd12653f67d36e1fd23e80a780e9b1104f4dc27e8a1c5e89eaa","c":1788080334026},"323":{"keys":["answer","source"],"sha256":"d562de0a5548ef6d937a78c147148c54e074e5c10b54f7c410ef281e8e48a2fa","c":1788080334026},"324":{"keys":["answer","body","source","title"],"sha256":"c88a588ce2d2301ad94ad83e5783b42426a1b0054e44e3b0d8462b596a706ab1","title":"移动端【演化】为何会发展跨平台框架？技术选择应看哪些长期因素？","c":1788080334026},"325":{"keys":["answer","body","source"],"sha256":"d3617f42c2e3ef3bd410bf6e6da3793f6067eecd42a42e71cdc1a566039b8343","c":1788080334026},"326":{"keys":["answer","source"],"sha256":"f46934f6fcdf248b90d3184ce230976cf0ee16fb8050d24b057c3edce0521e48","c":1788080334026},"327":{"keys":["answer","source"],"sha256":"a1398557b882f4f51f1bf1557e1e496b8dddd58bce52b8d2a552fb10dfa0286b","c":1788080334026},"328":{"keys":["answer","body","source"],"sha256":"99b4ef12cdf9c4a259df18d8c869a750ac927021f89c6b290388a45ed8212d6d","c":1788080334026},"329":{"keys":["answer","source"],"sha256":"4cb453cc5dcc9857997f58598728102d32f6ea3fcb452242ad13d8f3b645558c","c":1788080334026},"330":{"keys":["answer","body","source"],"sha256":"c684ed5a7e5b3daba9eb13d41ea1a3935345b1c986f3feccd62ee19dcdf2faaf","c":1788080334026},"331":{"keys":["answer","source"],"sha256":"0375dbce012c981af97b6d4d4503cd4797ada3c6579fa452a3fbf3eeee8a51bf","c":1788080334026},"332":{"keys":["answer","source"],"sha256":"1376d301fa74954093de97bdff257e5dfefbb8dc7a2eec6468393d0301f8f002","c":1788080334026},"333":{"keys":["answer","source"],"sha256":"a849a3f18739a8d4ebacfe1c1e9ba65cbe7feadb2f5ec9b5399cd7d930f193ff","c":1788080334026},"334":{"keys":["answer","source"],"sha256":"88bc436f18175bc749d4a0e7962b7bbe405455b5f803a6b56d368dc1966f487e","c":1788080334026},"335":{"keys":["answer","source"],"sha256":"50948a09dfa39875311d4e58237596b3285c645bbb714a4cd98be4082a6cd4d8","c":1788080334026},"336":{"keys":["answer","source"],"sha256":"3078839736bbc1f7be423ef144a284136c2c43afce6d74ab4303a205930dac1d","c":1788080334026},"337":{"keys":["answer","source"],"sha256":"23ec0742f4e4666d57c321596ea3a500fb07c3675063a31c8c5f383a9c3f504f","c":1788080334026},"338":{"keys":["answer","source"],"sha256":"ceb4a99eb9d88621c566414982b9fd51d767ce42dbfb9ab51b732de05976b2db","c":1788080334026},"339":{"keys":["answer","body","source"],"sha256":"bc1b8d6529ba8f26eda653cdf4f2b6d1d587e42635f427437d5523d34186eb76","c":1788080334026},"340":{"keys":["answer","source"],"sha256":"cd707016513ac8292ee704655ef572f7f7888f5b117b237b4b8072006e301f15","c":1788080334026},"375":{"keys":["answer"],"sha256":"0de10354abfb4cf75426400fb3af5c73863746e56d9c727a9ad5531077d80955","c":1788253743434},"380":{"keys":["answer"],"sha256":"a83ee459fd5a7cb782803f4800efb00b8a7e0d31df398afc3529d5ff7dbc482c","c":1788254736994},"549":{"keys":["answer","source"],"sha256":"2f7abeaa38128ecee57f16ef05c3ac3dc5ea0dd1ffa963168449a68d80950619","c":1788617818532},"607":{"keys":["answer","source"],"sha256":"5ee218ff46e96772d44d9c6023c6cedabc3b5df151076962d2a7d25edf70ca2e","c":1788617818532},"608":{"keys":["answer","source"],"sha256":"4fd603e77a9f0534d3cc6e1d6373b06dedd0cefbf56a11c5c1fb789490a60825","c":1788617818532},"609":{"keys":["answer","source"],"sha256":"38e6c60e79a8fb269ff0aa6e8780d050104943bf912d7a2129cf8e1bf3c7973b","c":1788617818532},"610":{"keys":["answer","source"],"sha256":"4aa0f7b3290a91d24c01a6acc62be5c9b59f99f9aa0a9df72377760db4be73e7","c":1788617818532},"611":{"keys":["answer"],"sha256":"9fe7ba2aeb0769a946112942f3b70664eff966d3d66b7459cef0d73a636d7007","c":1788617818532},"612":{"keys":["answer"],"sha256":"dafb11259872600ee378983c80708014f2b7c8fa1d628652c0af98dbab5250d1","c":1788617818532},"613":{"keys":["answer"],"sha256":"61a7c5a77eea71e33049901e77c83765957850bfe09038e27867828c61b18665","c":1788617818532},"614":{"keys":["answer"],"sha256":"c6a338615e798f58947252ecb6857cf31c42ba5470942b295a1767e40ea760a0","c":1788617818532},"616":{"keys":["answer"],"sha256":"351ae2967beab0dd6b6d8a8edacb56273dcec6037fe2d5c2eaf86f4afb6b97e7","c":1788617818532},"623":{"keys":["answer","source"],"sha256":"04dd209e7b77bafc9077ceb95f47eb893de7244b11a43f35a25e7a25fc19e8a9","c":1788661417223},"641":{"keys":["answer","body","source","title"],"sha256":"f566903c5a54eebcb2984875fed03d955eafeefa8b7f80543c2a73b3aed6a21a","title":"Java CAS 与 ABA：下面哪项描述正确？","c":1788786866366},"645":{"keys":["answer","body","source","title"],"sha256":"b26ccec7d852e856fa0228d14d34e2c7c814bf7e722ba4dc371f94978d4030f0","title":"MySQL InnoDB：关于一致性读的版本可见性，哪项正确？","c":1788787121465},"653":{"keys":["answer","body","source","title"],"sha256":"4581dd5e574c8c768901a522932afe902347d5f7a09d393b8b4bfbd1f33accda","title":"DNS 解析与缓存：下列哪项正确？","c":1788787318731},"678":{"keys":["answer"],"sha256":"4f9c5efd7b9591072fc2a282d3b6393aa23daa1fd8abeeb01fca742da71cc879","c":1788876248273},"679":{"keys":["answer","source"],"sha256":"f9bb80bd5272721bc3b2bc286584aedd44676d7d4386a3eb93073749adccad5b","c":1788876248273},"681":{"keys":["answer","source"],"sha256":"38dc4d9a64cbb677bfe128ddfc5485915cf4cef1cefd838d2be147172735c848","c":1788876248273},"682":{"keys":["answer","source"],"sha256":"41895e7088491e51972c12d5dbd68b90ced6eac6a069bda20083c06bf5ac84ad","c":1788876248273},"683":{"keys":["answer","source"],"sha256":"98620dd985913ac9daa8631767b39d7a38e630cb78ab5b6b877620d5b585b7b6","c":1788876248273},"690":{"keys":["answer","source"],"sha256":"d32684f44feeff484f3019f2c7a87c7a165418fe48d30aabede59b44be0c633a","c":1788876248273},"691":{"keys":["answer","source"],"sha256":"9f6d3be95e0a21c3ec781ca78d7a75226671c1ebe94f3dd7a51669150e6116c2","c":1788876248273},"692":{"keys":["answer"],"sha256":"ec47c9494dce857a66010e712eeec9012ee56c2f7f8628f259100e6a3a687277","c":1788876248273},"693":{"keys":["answer"],"sha256":"810d22a6068c2c9e568f15c2dc8d29ca2c4779bd438bbea20afb96b93135cb9d","c":1788876248273},"694":{"keys":["answer","source"],"sha256":"19fa12c3879979a7b360bef4a768a22bb151b136e0b9ffb10bdd2e13be60954d","c":1788876248273},"696":{"keys":["answer","source"],"sha256":"7c042bff3283921e51f310863da503127a65e002e5f3b29ae7643ea4d6b84a29","c":1788876248273},"697":{"keys":["answer","source"],"sha256":"cd85690b7fe8cc5d13bda3af6b811fb4126691bb1f2b4f630d8086f97aec963e","c":1788876248273},"698":{"keys":["answer","source"],"sha256":"7b42beb691eb842224717bf2042e76fea7a87edee0f1f2077cd381768a358f3c","c":1788876248273},"699":{"keys":["answer","source"],"sha256":"5455f58665e0f20791a38823d35b63dd98f2661bb238b85b0f5b1e9bd1ab12ed","c":1788876248273},"700":{"keys":["answer","source"],"sha256":"ca84b198f09241091c1d440e4bc02cc45a62e7d67e5cc7fa548c91c49e9a80fc","c":1788876248273},"701":{"keys":["answer"],"sha256":"3c142efe5438e75d0a12b81d0f0fd7ebccb8f2819b6d4a0c2dafdd8a4ed879c6","c":1788876248273},"704":{"keys":["answer","source"],"sha256":"7e6893c79fe30eee33c5f4092d40d329bb4497da04823e7052ef38c778f04c4e","c":1788876248273},"706":{"keys":["answer","source"],"sha256":"9c7248c29ae2242734e03fbddcf454d513c2c36770031b7f659fe7a5b838b0fc","c":1788876248273},"707":{"keys":["answer"],"sha256":"06daa6ec6ebe22fa8ab294873f25540131a6de594b7696c128d03f6ea0949c00","c":1788876248273},"708":{"keys":["answer","source"],"sha256":"4b68ac23a09ac0d195743e5d56bb416f8604232e2235a6ea386586c9044aeb2f","c":1788876248273},"709":{"keys":["answer","source"],"sha256":"84ca3f693189dcae660f3b10982c8be8e22eb643cfff98330cbda6a0a4a3d6a5","c":1788876248273},"710":{"keys":["answer","source"],"sha256":"d63f737d17d5736f7d7f74e8516c99d7f62ba8b4bd2e36f1f91975ee0f883be7","c":1788876248273},"711":{"keys":["answer","source"],"sha256":"66e0a42b7f65a15dfc855cacf91e19467aa5035695e562ac80002e72120efe8d","c":1788876248273},"714":{"keys":["answer","source"],"sha256":"b5ee1dd36bd755a3c3d50008c990cc61451f46807edccb05dd60d439ba8e5c16","c":1788876248273},"715":{"keys":["answer","body","source","title"],"sha256":"86a937a2861432b87978f1e84fe9a46f04af45de142fcea6859e56bb32c9dbbd","title":"Angular 的双向数据绑定与变更检测：Zone.js 和 Zoneless 有何区别？","c":1788876248273},"716":{"keys":["answer","source"],"sha256":"ad143d48cd5a9342311b360ea1f8c32fbdd216ca9ed34ef8493a2e700bcdd0c7","c":1788876248273},"719":{"keys":["answer","source","title"],"sha256":"b40a121c17b8c9a31b9b95fba5f3f59ccb5d818bba14b58540c97c757e594288","title":"npm 构建环境有 TypeScript，而生产环境只部署产物，依赖与版本如何配置？","c":1788876248273},"722":{"keys":["answer","source"],"sha256":"bbfa21914f7c30cc98d3a42ca7a9650c87a9eadca9818bc95782a4d550828892","c":1788876248273},"723":{"keys":["answer","source"],"sha256":"2914f57d2c322de6d9150f00187e1514afe47152e73f76f8c9594d6a5c7baad0","c":1788876248273},"724":{"keys":["answer","source"],"sha256":"39f73c03efe453f0f7b6a2549ca9d42e6deb46f85117a31857b34445b69fb105","c":1788876248273},"729":{"keys":["answer","source"],"sha256":"f61dd272b3b4ba073dfca8e74fd7e4a5eddac3db7579fbc0d2c28ef18f8bfc14","c":1788876248273},"730":{"keys":["answer","source"],"sha256":"49d0c9002d2f8ec11b80fc37b7a2bbca847e9d18c43450fca88508d3e395e1d3","c":1788876248273},"731":{"keys":["answer"],"sha256":"43bb45d31b78f9fac3110e56ff2c3edcab88d2c20eb13132e5c2418a5af42aa8","c":1788876248273},"732":{"keys":["answer","source"],"sha256":"332c40a2db8a40b792620ccb957408046bb55ceeb8833021750b407d38c1af39","c":1788876248273},"733":{"keys":["answer","source"],"sha256":"f8725634fbc1abb7b6cec6a6a61b73f72d3cb9a2411a8c5ed03fddfc1c717a39","c":1788876248273},"735":{"keys":["answer","source"],"sha256":"8c3f47d8fcaacf9157a18c257cf93bc983a9a2739a4b02562a92439b70fae4f4","c":1788876248273},"737":{"keys":["answer","source"],"sha256":"2cc21bee9bac270b6512180fa0f2479f023bca43bb0cc3a10f7c2810797ab3cd","c":1788876248273},"739":{"keys":["answer","source"],"sha256":"4f2aca3518b57a25c512b0df7efb3c0841d5a21a9ce94e40db0ba92dd2e8cb78","c":1788876248273},"741":{"keys":["answer"],"sha256":"e312013536fc1a129906aa3d3a78ef47a7e1faebe5284f46717e9afcb02ecae0","c":1788876248273},"744":{"keys":["answer"],"sha256":"c7ccfca8867d459b2b5457e639f0adb5eb6035851e46056e4056a21a372bd62c","c":1788876248273},"745":{"keys":["answer","source"],"sha256":"e0a4927e4bfb79181db73470c137e99d505437354c90da9d7e3e47e72511be52","c":1788876248273},"747":{"keys":["answer","source"],"sha256":"9560cd555b1451bff0a8faf830da7ef71ce7575b024cb1f60b3e1cb5c0ad3660","c":1788876248273},"749":{"keys":["answer","source"],"sha256":"3957b0be04f8dbb741d661d0432a0045cd0dc3ef108a30f5832d8bbe7db966d1","c":1788876248273},"756":{"keys":["answer","source"],"sha256":"594fa583195792a6ee05df63b1ff962d3fa547320e2b7c8afb4203fa0b8dac93","c":1788876248273},"757":{"keys":["answer","source"],"sha256":"03ddfde7e618456c531ef6e6f0f528f97608e6ca899d61f5410af731e440a190","c":1788876248273},"758":{"keys":["answer","source"],"sha256":"ac4ecb9fa59189a6a1876c6771b0f19e1f84ad4321a5535f622d5bc0f5a88b83","c":1788876248273},"759":{"keys":["answer","source"],"sha256":"02c084960e3667127c4344099a0804a641283b57e1e2287ebef857f32acffc37","c":1788876248273},"785":{"keys":["answer","source"],"sha256":"b1c68769a75182661c47291f9578a49f417b651ffcf8984adf3ce6d65e6d28f3","c":1788876248273},"786":{"keys":["answer","source"],"sha256":"5f50ba3bbfeeb50ec150d5fb3924b21a35a1da82ed13ecd328e8163de9cafe9c","c":1788876248273},"787":{"keys":["answer","source"],"sha256":"7316b9adba3a1f65c739d59bffb977ccf3a48db1cc3055de70b1137460d2909d","c":1788876248273},"788":{"keys":["answer","source"],"sha256":"391559c8c999039b1a67f0629a4a7aba78e85d039e68952cc6511ca36fcebe26","c":1788876248273},"789":{"keys":["answer","source"],"sha256":"43b4c1859d03da6c038d97fe7ac5e1f1f60f27da9d6c503a372e7722c398ad41","c":1788876248273},"790":{"keys":["answer","body","source","title"],"sha256":"4b933a2f1eb3bb5bbe8ee6fe1cfe5ebeabed79c407a9e169d1e77736c72e323f","title":"搜索系统的召回与排序：粗排、精排和重排怎样配合？","c":1788876248273},"791":{"keys":["answer","source"],"sha256":"fa01ae9649dc479fb2c0ae2fb0b43cf0972df3cdc5acaf2e697a17426e98419e","c":1788876248273},"792":{"keys":["answer","source"],"sha256":"16cc795ac2f685138f7af60e19dfe5e19c6466e47aa445725ddcb594ebe60a40","c":1788876248273},"794":{"keys":["answer","source"],"sha256":"c3b3494a020736db0ea28ec7598909f72cacb65b1abc8f771fcc6a33e9e71d8e","c":1788876248273},"795":{"keys":["answer","source"],"sha256":"9256a1f1b6446892f34a06294d450f274728972acfa990cfcc3dcc1db6180010","c":1788876248273},"796":{"keys":["answer","source"],"sha256":"9e455b6ee94106a2fec25fba1c0a09e5dee3c64110cd3fd32e125186191bccba","c":1788876248273},"813":{"keys":["answer","source"],"sha256":"77a72d405823c5ab2d1d9360f7e5b30c702d23d2847ca91b77fd8b6420323e80","c":1788876248273},"814":{"keys":["answer","source"],"sha256":"840cd4091342ca8d0e33f2f13ca67350cb25dd3087e6c2529a4679652391ca4b","c":1788876248273},"843":{"keys":["answer","source"],"sha256":"7341a9fe3aa310a4dbd1879822e505019dc4650309f7e6a7cd16fd102a2d0270","c":1788876248273},"844":{"keys":["answer","source"],"sha256":"b24c5b449efe1f58de1e45ec4a6877340868307076358ecc17b47c7f06a679dc","c":1788876248273},"845":{"keys":["answer","source"],"sha256":"63fca68bc99b4d538aad9b85fe186a16579c4b0e497d8e5801c61dae942b8203","c":1788876248273},"846":{"keys":["answer","source"],"sha256":"44cf7c1b7138dba7eeaa2b0aa37b7a6057fc0e9ae30d912ff5f3a22e3e8757b5","c":1788876248273},"847":{"keys":["answer","source"],"sha256":"cabc560e00efaf557162af745cee60bace137d4238fc7b1112a8d6d2804415cd","c":1788876248273},"848":{"keys":["answer","source"],"sha256":"afa5609ce642e5ed9d55c790db475df53c2a7877a8de2fdcddb940429c2fc0a7","c":1788876248273},"849":{"keys":["answer","source"],"sha256":"c9faf599c1f33f918a2aab4a2d728fcf4a7352171534550a813e9a3bb1382730","c":1788876248273},"851":{"keys":["answer","source"],"sha256":"9ab43c72a07f3932e5d327d57d1b9801a73643e91a0cba35d09bf04e6a15dc7d","c":1788876248273},"852":{"keys":["answer","source"],"sha256":"ebf5f6193d8a4f88d0565a5289dcecf7995a844588e820727430aff7f7c2a679","c":1788876248273},"856":{"keys":["answer","source"],"sha256":"f5aefda1bc1ee5f7eb9e9ca18ee61035bcccfd4799c8cc3d7266662caff4f76f","c":1788876248273},"871":{"keys":["answer","body","source","title","type"],"sha256":"837ccdad4426aefde2120c6a3932c9217ebb951cf9ba2c8969226d40b7f201b7","title":"Git 常用操作如何逐项辨析？","type":"简答题","c":1788876248273},"872":{"keys":["answer","body","source","title","type"],"sha256":"e616b270f16444f67fbb3dac19d929bd6e62487471fde97f0289f2cb192281ee","title":"浏览器任务与微任务：逐项判断常见回调","type":"简答题","c":1788876248273},"877":{"keys":["answer","body","title"],"sha256":"f4bfdcfe06956e0ad929f5c5812262187df4a5063fd2b3ead37b81a7b38be84a","title":"Bash 特殊参数、默认值替换和命令替换，下列哪项正确？","c":1788920526086},"888":{"keys":["answer","source"],"sha256":"918d7ec941fbe3dde66831a49e6a34e435ff42929721b25450cda3fffbe92ee7","c":1788920570423},"895":{"keys":["answer","body","source","title"],"sha256":"f845e3912f38e4b9e720684bf0e6145e1211147865853cf91494f020bb294b76","title":"分布式锁选型：下列说法正确的是？","c":1788920598089},"896":{"keys":["answer","source"],"sha256":"16c396a655b36befa82f625ed4a46239d685918d9aae35428537505326dd0ae2","c":1788961798435},"897":{"keys":["answer","source"],"sha256":"43fa684aa16549d6b6478189e9c731047b21cd1582ab12555ff0ab1683168169","c":1788961798435},"898":{"keys":["answer","source"],"sha256":"ca636a00001b40eb2c0f8beaf545939521aff868554776f476ffd17d7adc1e4c","c":1788961798435},"899":{"keys":["answer","source"],"sha256":"c260fb11cd105cf4d5cbc96ea94318802ced87063ba20d6d86b4a70f1a629fb8","c":1788961798435},"900":{"keys":["answer","source"],"sha256":"7ab67c66a1811d6b2f1e3469b75b07bb80a6a37c6ea2f9983d3f9a730a2f0e01","c":1788961798435},"901":{"keys":["answer","source"],"sha256":"fd9a90090c1dd9eb8bc63d0a013faadc733ead4daa77e0bcf4996a2f638deb70","c":1788961798435},"902":{"keys":["answer","source","title"],"sha256":"11bcfdea04dce068dcf1742be35b0dbc1141d7d66b3b47fb93d97894832f39ba","title":"InnoDB 的 B+树式索引为何适合范围扫描？页宽与主键宽度怎样影响成本？","c":1788961798435},"903":{"keys":["answer","source"],"sha256":"61f7eaf79f10a0fc47770281f92263a9f6606230767a31afccd3b8afbb4d5592","c":1788961798435},"904":{"keys":["answer","source"],"sha256":"72824784874f6f297c51068811d993b4f0ebb5fc40ff54bca31cf7440c248815","c":1788961798435},"905":{"keys":["answer","source"],"sha256":"ff9809395f29bbbe66dc648f8e9f6817bd68c17bad3cfcfd1e0ba7820dcaafe5","c":1788961798435},"906":{"keys":["answer","source"],"sha256":"d1f7b44bd148cd456196a3e06aa8a34c58e13e0cdcc90df9b2c69a57fed91366","c":1788961798435},"907":{"keys":["answer","source"],"sha256":"cfa882694c0099309a98ee3adb55c8ce80f0761d1328d89782c2b31914d5892b","c":1788961798435},"908":{"keys":["answer","source"],"sha256":"1c778c157910aed030fb1b55822a9cc3b419bb95d0a9a39e7b6d7f7c87078b6b","c":1788961798435},"910":{"keys":["answer","source","title"],"sha256":"dccd6a17db0112d0b467c1b6ef9040f0b612453d2e861c36da9b80f5902c665f","title":"数据库写入成功、缓存失效失败或读副本延迟时，怎样恢复数据一致性？","c":1788961798435},"911":{"keys":["answer","source"],"sha256":"f2061a560471d1ce4c9fc92a3cad30cd40f68d22735c1b2ff99a7d7b2a2e4a06","c":1788961798435},"912":{"keys":["answer","source"],"sha256":"1d438c22162ee024d5e39c3bace51b72834917d993805b11e383df3c870e400c","c":1788961798435},"913":{"keys":["answer","source","title"],"sha256":"8735ff0c921c01f7ec879efbd8070eac6410d88ef3f87931bd39457ec044e01d","title":"首次打开网页很慢，如何用关键路径时序区分网络、服务器与浏览器渲染？","c":1788961798435},"914":{"keys":["answer","source"],"sha256":"3a61527ab36fca568a374dc35d400fe971a9a899ff4b3c4be7f4fcc9537f4639","c":1788961798435},"915":{"keys":["answer","source"],"sha256":"ae91f19052a8bf38fe868d4e37e9aa6d24f0f5e490a70189b5a61a7e806c9ab6","c":1788961798435},"916":{"keys":["answer","source"],"sha256":"fe1150e2b130fa38f805435c312aad67095240f4c681bcae8b10fe4e2f306f68","c":1788961798435},"918":{"keys":["answer","source"],"sha256":"8574f3704c72d6dad525a6efd88249deadc9ac1e88f37772dd18bcea6ac53302","c":1788961798435},"919":{"keys":["answer","source"],"sha256":"787eaf74589dd911d3314c1e0bd74e276f1bc6cb01689e9ec3b63ff5f2d3dcc6","c":1788961798435},"920":{"keys":["answer","source"],"sha256":"53f8ab55374a8903830a3a5e666519a6f0011c9a4d73f0c43250d39509d131b4","c":1788961798435},"921":{"keys":["answer","source"],"sha256":"8f8537ec89341ceb43fa675d9f89da64011dee8277ce16d2821b6e4cad5963a6","c":1788961798435},"922":{"keys":["answer","source"],"sha256":"3054ffb969010a5ae52b9e1dc1a82f2e1d22f2167799a0b08c6023e17adf0668","c":1788961798435},"923":{"keys":["answer","source"],"sha256":"a6f3c29ea08a078be2374ea4cfce25b6a38f01e8a0371b06c137942f9ae2ba2f","c":1788961798435},"924":{"keys":["answer","source"],"sha256":"60426fadfe471a6852da9c829d133474f8b26ec808fcebb66a7bd57520304084","c":1788961798435},"926":{"keys":["answer","source"],"sha256":"5a1c0504b168935266354ed2b44b931b8bc17a001505814572c1d1cc36d9570c","c":1788961798435},"927":{"keys":["answer","source"],"sha256":"502a545f9d0df02e363241183aec121f861e02852984f2ca99a83988064b3e66","c":1788961798435},"929":{"keys":["answer","source"],"sha256":"ea8456eb4813fb1e843975975da7457a9a7b6c83ad994b2459141d4c3da67b97","c":1788961798435},"930":{"keys":["answer","source"],"sha256":"b89f43d67289e265aef4d5c1e49b5aa3475bdedb9c79884bc0bf972282700111","c":1788961798435},"931":{"keys":["answer","source"],"sha256":"8838b3a35e440d55a8540d34eb2f19be4e09c417b142c2fa4b510dcd86ca678d","c":1788961798435},"932":{"keys":["answer","source"],"sha256":"690ddaaacfce84b48160b38cd10212e68d1c412dd179e15e9391e0b0b366512c","c":1788961798435},"933":{"keys":["answer","source"],"sha256":"d590c080a4ed7b7c576f792832feec9e62c8a1d04bcc8c01a05f827adcc02d75","c":1788961798435},"934":{"keys":["answer","source"],"sha256":"d13908e235a6caeb15e0a861e27c1dc08511c86c324bc333f6afb25d128560f5","c":1788961798435},"936":{"keys":["answer","source"],"sha256":"18c48448a1aa50e1990e5029df3d9b6d5e852c10d3e84e8a1c451be0f6f59ab6","c":1788961798435},"937":{"keys":["answer","source"],"sha256":"24e27367b1e01e38a16e410edc5b4fed0b6076279d1515160c367e1dda806280","c":1788961798435},"938":{"keys":["answer","source"],"sha256":"55aeb9e4f6bac232b22e157a3351e31fd90d373e59fdd5b28fc61b194bfa370b","c":1788961798435},"939":{"keys":["answer","source"],"sha256":"bc5cd0d2a28c12b9810ed90ad915dc2e8e24343981db013d5aa04b4ff896137e","c":1788961798435},"940":{"keys":["source"],"sha256":"48c9237440475a10f77f94de55507c6e296a484698bb4e1039fca8cf9d9e670f","c":1788961798435},"941":{"keys":["answer","source"],"sha256":"383af2ae4e961f89d59de3b0d215b1a7e0feafac253c71781ef6ffc82784abeb","c":1788961798435},"942":{"keys":["answer","source"],"sha256":"fefbf4070985a335f0e09d0a9a3affe9073e895dc03b7ff2453c218bcd8d34ef","c":1788961798435},"943":{"keys":["answer","source"],"sha256":"778a61946e1ed2ad413396116c41ec4065034bc7ee15021264b74e29843e04e2","c":1788961798435},"944":{"keys":["answer","source"],"sha256":"05302ca66a834224c8adcee87d4ac55b1b3184e5c6033ffa925e7f87669dc973","c":1788961798435},"945":{"keys":["answer","source"],"sha256":"5efed334a8e5e5aeca09f2bdbc5d92e42d63351b9ab1f966d868d53e7c09735d","c":1788961798435},"946":{"keys":["answer","source"],"sha256":"d76dbd8ad2b212f0c75ca8704d6de60495b4fb951762855613bd22229b5d2e27","c":1788961798435},"947":{"keys":["answer","body","source","title"],"sha256":"a179a1601463413229c0a8c03cec3ae8b02854dd2364c9c0cbba915a280e24b7","title":"闭包与内存泄漏：反复进入页面后监听器持续增加怎么排查？","c":1788961798435},"948":{"keys":["answer","source"],"sha256":"ab2e8dcfa345d93b2217ed7a5b719f7a98adbae0778f50f8f3a1642dd2f8298a","c":1788961798435},"949":{"keys":["answer","source"],"sha256":"a5f1e67be681367922d9557a8ebfa8a22c743a60cbbf3c4f2c66e3a5089f5e0e","c":1788961798435},"950":{"keys":["answer","body","source"],"sha256":"6b26d3e6068873e89822a3f4440aa12a6f086dbd939b0a2ee0b7fd91216d0d02","c":1788961798435},"951":{"keys":["answer","source"],"sha256":"65d348dc8969aae49ed92bd8727d4124a4e0a1ede4cfbcbebfc950e3fbcd5a29","c":1788961798435},"952":{"keys":["answer","source"],"sha256":"fed9a45081d8e7d0b47d2190ad910996648386dce79fa3cff252bcbe0cc63673","c":1788961798435},"953":{"keys":["answer","source"],"sha256":"4547abd5645fde441ed50d99699ea68e03d02d1f3ef4396cd063319c6c33a5eb","c":1788961798435},"955":{"keys":["answer","body","source","title"],"sha256":"86c7bda2c545e8cf1e1eb104480e94361f171379cba552fcf70471792d8d65e5","title":"JavaScript：let 的暂时性死区与 const 对象属性，下列哪项正确？","c":1789007316853},"965":{"keys":["answer","body","title"],"sha256":"277d33f990664d1f078a42c83df74d91da9c2e5300d8c2615fefad3e51aa1a1d","title":"已知二叉树中序和前序遍历，求后序遍历","c":1789007377187},"974":{"keys":["answer","body","title"],"sha256":"3aed649a4686b34621beb2f938dbf7ec11db6350903790c5ffcc92c7998df3cb","title":"提示词设计：关于示例、推理与输出校验，哪个说法正确？","c":1789007420353},"1088":{"keys":["answer","body","title"],"sha256":"c99e6984eb56ce2e635080d8d887c08469526f9010f0c0c63edc39bb41117d70","title":"行为面试：哪段回答最符合 STAR 的表达？","c":1789127754484},"1095":{"keys":["answer","body","title"],"sha256":"fba3b33c920cc546dfc348c213d53374b1229fe89a8932dc47a66d9c6e24ad3f","title":"腾讯云 CLB 会话保持：下列哪项正确？","c":1789127767856},"1101":{"keys":["answer","body","title"],"sha256":"31f7986ce1f689cf6cf1408805d73d5ec0bf6df85996f7c4533a23049f0704a6","title":"Spring Bean 三种初始化回调，通常哪种顺序正确？","c":1789127779051},"1115":{"keys":["answer","body","source","title"],"sha256":"e0479196453d20df232dd47cb956588a0a0852d4d1261d4bfedda12ffa735ad2","title":"Spring 事务传播：REQUIRED 和 REQUIRES_NEW 的区别","c":1789267215208},"1131":{"keys":["answer","body","source","title"],"sha256":"f2accee456d62fbc3f0d6af6dd1c06bc113bc513d1f07595094ee81cefcf411c","title":"HTTP 缓存：下面哪项正确？","c":1789354044827},"1138":{"keys":["answer","body","title"],"sha256":"182390b82183904ceeb14e0ea62f5290fbd942f95c230b54dc1df171d0173159","title":"systemd 的 enable 与 start：哪项正确？","c":1789354048894},"1139":{"keys":["answer","source"],"sha256":"5bf15522d49e622b0214b51011fe5ad0dfb24c412348f6d906fda00226ff6b11","c":1789354049433},"1150":{"keys":["answer","body","source","title"],"sha256":"c22c5f5527a91e9ca8c8994349e77503e6006d8045b0457ca76581c37dd01915","title":"Kafka 顺序性与业务键，哪个说法正确？","c":1789472981370},"1155":{"keys":["answer","body","source","title"],"sha256":"4b0d41c4c7e12c74f45f6f46b105c68938197ab118ab1d38f10ef60fff83c519","title":"Kafka 消费位移：哪种说法正确？","c":1789472981783},"1157":{"keys":["answer","body","source","title"],"sha256":"9ed8d584ed0fcd6abe748fc50ca66833581d50b56eb10b59cfb7d363079c8526","title":"浏览器动画属性和渲染步骤，哪个说法正确？","c":1789472995076},"1161":{"keys":["answer","body","source","title"],"sha256":"55f4cd34d161f51697f6c20ce81e32e4fbbef11cbdaf031246d8d3a9ef186b59","title":"Cookie 与 Web Storage 区别，哪个说法正确？","c":1789472996703},"1173":{"keys":["answer","body","source","title"],"sha256":"e467e16b39518d7a6422a8e5a905fc786a906e2e691087349bceec2aefcec6ef","title":"Vue 3：关于 ref 与 reactive 的用法，下列哪项正确？","c":1789612066344},"1180":{"keys":["answer","body","title"],"sha256":"b6e5ba08583725afa086901e8c92b8d5bfd8ceaeed81c80811e0a33d5161afd6","title":"大模型推理 KV Cache 与显存占用，哪个描述合理？","c":1789612552535},"1186":{"keys":["answer","body","title"],"sha256":"3d446a4727731349b42f7e1c9c16bdaac247990bd652ed16d8c694de1e2ea05d","title":"行为面试：如何表达真实、可改进的短板？","c":1789612773590},"1212":{"keys":["answer","source"],"sha256":"063d3363e661a20342537529a9547bb99cbf2130764c32be80685876ef7b8aa0","c":1789956995765},"1243":{"keys":["answer","source"],"sha256":"95a95c5524d49304316b68cabfdb2fa6426578d4817e299f161050c8aaadf77d","c":1790386835774},"1246":{"keys":["answer","body","source","title"],"sha256":"66f5ccf97f4cffd6953fb2a344ee3f84d1c9f0bfcbc35aeb37e735a3de1586a6","title":"MyBatis 与 JPA/Hibernate、Spring 事务集成，哪个说法正确？","c":1790386837720},"1368":{"keys":["answer","source"],"sha256":"9c206cf648e8b4d4e5a9fbeec4ff26fae7618c2e39cd9d762d9510ce25a4ccda","c":1790399980025},"1412":{"keys":["answer","body","source","title"],"sha256":"b37392d0da39aeaf69b3c04f430273ec1a146200712a5c447bcbfe05cc9c387e","title":"MongoDB 与关系数据库：下列哪项正确？","c":1790826823892},"1419":{"keys":["answer","body","source","title"],"sha256":"92b63ba8437acd68fe663a41ed3256420bea5bc5c985df63f16202715f023eee","title":"CSS 盒模型：下列哪项正确？","c":1790827132842},"1426":{"keys":["answer","body","source","title"],"sha256":"b15f0fc26decdc7535e619c6e3439433a10bf30ce8469f3756ee63afca132190","title":"Java == 和 equals()：下列哪种说法准确？","c":1790827347992},"1434":{"keys":["answer","source"],"sha256":"2f8c99a0543e82822925b134d3ea0df199878ee0e8173ae5b0a0f6610675c256","c":1790828439449},"1567":{"keys":["answer","source"],"sha256":"35e9a3477e101bb14681de022665d632f4eefaa7ad3e468518401a35ce8fe956","c":1791277338641},"1568":{"keys":["answer","source"],"sha256":"291fa3c19231a662aa0d72e537fdf947ce47991780d02dc61140772956b44792","c":1791277338855},"1569":{"keys":["answer","source"],"sha256":"6e76d297de6acf99a3fc475e6c95eaa9e475ac57fc024ac31f3d9032a0134def","c":1791277339127},"1570":{"keys":["answer","source"],"sha256":"14472bf5c18555dc3180519a75db06b88c10ce4c35b078b4b7fcd43a3f95142a","c":1791277339274},"1572":{"keys":["answer"],"sha256":"2845f91692bff6def02f6ee171b47e28fd72e11929f2d116c8487af2e31d8fe3","c":1791277339686},"1573":{"keys":["answer","source"],"sha256":"beb60ade0cbcafb82d75e0c7db84cfcc9a17aecd9f3b54529e703f89a8fe5354","c":1791277340053},"1574":{"keys":["answer","title"],"sha256":"9fd1d50187fd555e4e582f5c34d3b8d1827224885844a02eb6487b4597fc9a02","title":"订单分析数仓：用星型还是雪花模型，如何保证聚合不重复？","c":1791277370330},"1580":{"keys":["answer","title"],"sha256":"48ba939e7b225ff250bd7c00b23fb3f2913a8e79f07051954fc3af458ebf4aaa","title":"两部门报表口径不一致，怎样用数据治理与血缘查证并建立质量闭环？","c":1791277373027},"1625":{"keys":["answer","source"],"sha256":"49f3b994a06b557e6797dc58631724d9e042b540c78c537dd8edd8564dd6b47b","c":1792068880899},"1626":{"keys":["answer","source"],"sha256":"115a747414f9e27af4214399120cf2de3c4936b18575024fd38f51d4221237b7","c":1792068880955},"1628":{"keys":["answer","source"],"sha256":"f405d64eb48a634fbaebe04b401051e9789464a53fcb5444c61779379fe4a047","c":1792068881102},"1629":{"keys":["answer","source"],"sha256":"669c34273c98693160676b340778cd2005d9758153e7939a177efe898662f92f","c":1792068881146},"1633":{"keys":["answer"],"sha256":"fe09662ad5434206480017370f3263505198110a053022d0c11e4f973d616ade","c":1792068881365},"1635":{"keys":["answer","source"],"sha256":"a0c8aed02db9e79dbddc523076a867ab0d3f5f0aecca91ff5027a5d6960620e5","c":1792068881507},"1637":{"keys":["answer","source"],"sha256":"1d96993e5d9b2620dcdb6d8272df4a0b86f88133a37008fc490d0719f68c7578","c":1792068881619},"1639":{"keys":["answer","source"],"sha256":"f0e9936f67cd1aff2c37b1f0ce1535df73d9ac947353615191b91b6bf3b8a7df","c":1792068881691},"1640":{"keys":["answer","source"],"sha256":"0bfe56dad47f978f1234f69a8569cfee4b51a06b0d95777a62e827d15da60e88","c":1792068881720},"1641":{"keys":["answer","source"],"sha256":"39e77ee39923a92fae8ea704201ebf6e381f1ebb6faf61bc43b88c503c1ecfbf","c":1792068881776},"1642":{"keys":["answer"],"sha256":"50cb784ac4a54a4eacc38f989c122547ab477e883c00758f4fce23c2ba538883","c":1792068881831},"1643":{"keys":["answer","source"],"sha256":"d656a39095f60c64bf6953d9337487ec044fcf46b95a5f8fe8e17236cd87e6ae","c":1792068881870},"1644":{"keys":["answer","source"],"sha256":"563acafd9da5e33add726aeee0a0f4ea3145b3ed139bb4ee0f3f7ed4f4af31e7","c":1792068881910},"1645":{"keys":["answer"],"sha256":"c6c22fb8c92ee40c3900fbbc2550ea91555e0f7778d25fc9e37a580fb36dda39","c":1792068881983},"1646":{"keys":["answer"],"sha256":"3eab8772af21721914e4ff471420b5b363b4aef7207c5e24fbd40e0a0211335a","c":1792068882028},"1647":{"keys":["answer","source"],"sha256":"f042ddaa299f84621dfdee10eee42c2384e5cba592eed4e0dd1d985eb1b98e5f","c":1792068882087},"1648":{"keys":["answer","source"],"sha256":"4eed663e696da518525e78ec62b44c57dc602a685bd9a36b8fc8c204bd65d737","c":1792068882142},"1649":{"keys":["answer","title"],"sha256":"b5f281bb54a1125bf5b713dd957f88933ff5384c056774ef8bd53a71aa2b81fd","title":"授权内网安全评估中，怎样以最小权限识别关键资产并核验防护？","c":1792068882186},"1650":{"keys":["answer","source"],"sha256":"33b5a339778cb41ea94024ce00ae26032e1ef9cc9611369a45810f73028bd1fc","c":1792068882216},"1651":{"keys":["answer"],"sha256":"e7753064ec9c5d760dd7ac843b4f6939d052a1e35bcea85420107a83cc0cb88f","c":1792068882273},"1652":{"keys":["answer"],"sha256":"a964a3f7eafaa186196d9a2bf187ba6d84ea97a63617568d425b1f2aee30b9ef","c":1792068882314},"1653":{"keys":["answer","source"],"sha256":"db1e0d36408450881e058d0d63c4f0a881e4afc9d23fde071948ea3e4de0c972","c":1792068882357},"1654":{"keys":["answer"],"sha256":"a90b779926850d4bc40a59d09e13f25a5c480de8204e49fda70a3ff56e0873e1","c":1792068882406},"1655":{"keys":["answer","source"],"sha256":"d7ff469d68ab582cc486ac1864c3c1f5f99d5c3b926d9b43e35fc8a31efd84f3","c":1792068882461},"1656":{"keys":["answer","source"],"sha256":"da5db0c8b7304258cadaf10589126214e214c78e79780cb1785b8d4e5486f8d1","c":1792068882545},"1657":{"keys":["answer","source"],"sha256":"b8b02336417d2e9dbf085b34275c53c22a11a16af9a42e40ea5f5729804d95de","c":1792068882601},"1658":{"keys":["answer"],"sha256":"4afe8b934c396bf39b659579e8fc08d9a654fe18869e895402482c3d3985a6fb","c":1792068882696},"1659":{"keys":["answer"],"sha256":"d37bfd46dffd622e3e02a2d778c934f29aeca4acdc7e0fba3ba6c562675d0c80","c":1792068882784},"1660":{"keys":["answer","source"],"sha256":"e05842526db924350c35fd2952cce1b59bc0213606f45e4d7226507da290c36a","c":1792068882841},"1661":{"keys":["answer"],"sha256":"fc74ef27a2b16539dace6bc7f4ce5e91af4d52ee57ad38adc4eeb39b24f1a1fd","c":1792068882935},"1662":{"keys":["answer","source"],"sha256":"ce7c30519816ba3e0455e63b3585e5b49606d9366f65177145140aacdccae07a","c":1792068882978},"1663":{"keys":["answer","source"],"sha256":"0bef8671f470388aab066bc46e361ef868c9963a25b1abdc2312279409ac64a7","c":1792068883020},"1664":{"keys":["answer","source"],"sha256":"40247574ae57d46ce4dc4ec0c2184c3ea3f614756c2548791fee6775fcd3d109","c":1792068883054},"1665":{"keys":["answer","source"],"sha256":"6a151486d5402c616ee2dc8bed0ac1b211e96059d90216c7acbb77e591732c3b","c":1792068883092},"1666":{"keys":["answer","source"],"sha256":"bf61dd1208f18fc80a5a1e7bfc1962f7068d6c41ef1deb2515f28ea626c03f28","c":1792068883135},"1667":{"keys":["answer","source","title"],"sha256":"8d9399d92e8fb091a5af602932f107673210b5d3f0a66d40a2385ef9c7f492f1","title":"AMM与订单簿为何不同？无常损失是什么（并非协议的目的）？","c":1792068883178},"1668":{"keys":["answer"],"sha256":"bc896fdadd4b0fa225e2f1875e36fa42a460c1732338b06480d3ba0cf8c45e6c","c":1792068883236},"1671":{"keys":["answer"],"sha256":"dd44c84b277f1472f0304d8c49ccde649a6280ce9994fc6c17a90d8e2d5f2b08","c":1792068883382},"1672":{"keys":["answer"],"sha256":"4d02d72897307b6d12b306342384d125d3cd35f2118464200f24fd0dc15f4aae","c":1792068883423},"1675":{"keys":["answer"],"sha256":"db44888c4dacd7b44dfad11969ae489bc448a98c90ab48ee28947222e9d2e74b","c":1792068883557},"1705":{"keys":["answer"],"sha256":"69a523cfbad2059e167219b61db79e16dcdcd38a1f4d5b5b25cbb8d4ba58f52f","c":1792233505412},"1708":{"keys":["answer","source","title"],"sha256":"36d6a2d0bf114fd997ba14864ef6bab13db0bc29ba73bc86d1f85fbd619562bc","title":"LL-HLS、HTTP-FLV、WebRTC观看直播：如何比较实际延迟和选型？","c":1792233509548},"1711":{"keys":["answer","source","title"],"sha256":"d6b960fdef0fb2e55e2c0abd077f01b67353dae8e314366f08b527da3bc9d1d1","title":"跨iOS/Android/Windows音视频SDK如何划分共享内核与平台适配层？","c":1792233512727},"1713":{"keys":["answer","source","title"],"sha256":"da03665e06425bc5fa02a6385262ee5421c4d346a14c722ef7da7091909d923d","title":"连麦媒体架构中端侧合成、SFU选择性转发与MCU集中混合有何区别？","c":1792233513523},"1927":{"keys":["answer"],"sha256":"c2edefae1dc0cb50b8442a7d9e9b2f1184bf2997669d5ea40b389fe4420f3511","c":1792658142446},"2069":{"keys":["answer","body","source"],"sha256":"cedab579ae048b383a807b913a5a99fdccaf00b4c23f742fe6207d30b2a8e538","c":1793500245654},"2076":{"keys":["answer","body","source"],"sha256":"b732d1005bf0bcc10082792edde5b2d44d58933e0a6d832033e10ceabe93d2a0","c":1795180744836},"2077":{"keys":["answer","body","title"],"sha256":"7bcaf40495b025ed6bb7c11433b538a4b9486241356406089ceb7702479ce515","title":"云上出口网关加速已配置白名单，仍无法访问特定外部服务，如何合规排查？","c":1795429260554},"2078":{"keys":["answer","body","source"],"sha256":"235067dd17cf4a6e07e535e67f3071e3e5c8f0b96a330904e91bc48669142a14","c":1795573003650},"2079":{"keys":["answer","body","source"],"sha256":"ce937c9fd9cb4a69c90b2bbfc19b95fe0da23182142983e1cc67eb3c9b1be8f2","c":1795574039724},"2080":{"keys":["answer","body","source"],"sha256":"874cf2ef4aa08c9b63fdb2dd5c6743f8ac5ec49d7711a520b50989365b4a0db0","c":1795660412062},"2082":{"keys":["answer","body","source"],"sha256":"21791fd7851e26947898c281ae41e934281d1273a74d41178a61c2ca2c8dc77f","c":1795748964283},"2104":{"keys":["answer","title"],"sha256":"86487a77d28723a05da8c3a7b15cc5d1c0505e23eab901fbdd7a7938adcf250e","title":"npm 组件库为何需要 peerDependencies？如何验证与宿主版本兼容？","c":1795922796292},"2105":{"keys":["answer","body","title"],"sha256":"3c5cd0c8d65c47f18517105034135f114e93394ea06653968c5fe28b4c4836ef","title":"npm semver 与 lockfile，哪个说法正确？","c":1795922796469},"2113":{"keys":["answer","body","title"],"sha256":"23cf29869730039455db1c1d8a236342c28c8a411aca8b3e6f37a19c155e3bbc","title":"JMeter 线程数与 Ramp-Up：下面哪项正确？","c":1795922828055},"2125":{"keys":["answer","body","source"],"sha256":"5d906eb5e9e901f3c5ba141cc09f27f755ad99f05928b9cfb233c5c3b28d2fb8","c":1796021291394},"2176":{"keys":["answer","body","title"],"sha256":"5662fb0d8b3b01df7389183e2ef272aee0143c3adfb77ec4d2f588ca623fce63","title":"动态应用安全测试（DAST）的边界，哪项正确？","c":1796261705792},"2183":{"keys":["answer","body","title"],"sha256":"c9d68e9b6596d81bbad9ecd5a1831d64b94a901a6fe1e8c04461b3d8b787ed39","title":"YARN 调度职责，以下哪项正确？","c":1796261779465},"2191":{"keys":["answer","body","source","title"],"sha256":"4b36563513bbc94ed9647b917f567f09596e669d24df5700bc5440f5cf0463f0","title":"ESLint flat config 中 ignores 的区别，哪个说法正确？","c":1796264555115},"2197":{"keys":["answer","body","source","title"],"sha256":"f7c996d646ba22fe0de368c2ca53ee2f16c4cce1325fe45d0433dcb574876abb","title":"FinOps：以下哪项主要属于费率优化？","c":1796264611886},"2205":{"keys":["answer","body","source","title"],"sha256":"bf0c232d3da9316c6af45fb4f9ffb6070cf934cd03e24951e9e4e5dcd8177b7c","title":"Android Service 启动与绑定的生命周期，哪个说法正确？","c":1796264670697},"2214":{"keys":["answer","body","title"],"sha256":"de24aedec93e8f6ecb268583f55ceb2df66b6edb2ec09bcf595ff0a208bf9884","title":"DPO 偏好对齐方法，哪项描述符合原论文？","c":1796351102270},"2223":{"keys":["answer","body","title"],"sha256":"e92ea123ded1766215a06a3abe5be64d173b24ebf51f26737d471e471f7c4cb8","title":"Windows 远程服务工具的安全与防守边界，哪项准确？","c":1796351146712},"2227":{"keys":["answer","body","source","title"],"sha256":"e00b87eeec579c15c64ed83dc154a3886c2434e8365c855f4ee04030366f5a53","title":"Appium/WebDriver 等待机制，哪个说法正确？","c":1796351189150},"2230":{"keys":["answer","body","source","title"],"sha256":"c74293e05ecc5f10d557ac418e0e4ec9b2b9f45b7bac6fb77484f56d15f8a3c1","title":"Appium 1 升级到 Appium 2：下列哪项正确？","c":1796351192702},"2234":{"keys":["answer","body","source","title"],"sha256":"908985db97ed1d3c992bec9b8e22625556be805d4c39a058c767b5c9f61db92e","title":"Yarn PnP workspace 里找不到 tsc，合理做法是什么？","c":1796476126675},"2241":{"keys":["answer","body","source","title"],"sha256":"c4e37f8138afd9ec022cfc51c935330ea614d72c9ff320c8dd5ba96441932424","title":"MapReduce Combiner，哪个关于语义的说法正确？","c":1796476212296},"2248":{"keys":["answer","body","source","title"],"sha256":"3172f94147251f2262980a01ee42a9de13526f8f264a0aac550713ea23383445","title":"反汇编器与反编译器，哪个说法正确？","c":1796476291092},"2272":{"keys":["answer","body","title"],"sha256":"4b4336c3f5617d59e1ea1d44a74f9d0d3c096c955cb98db10c6534817cec69ee","title":"敏捷团队使用 Velocity 预测容量，哪项正确？","c":1796524411071},"2281":{"keys":["answer","source"],"sha256":"79da157b51dc7c032ea489969a1fae80a5438a32402d907ce7e00b282e0b83ea","c":1796609982219},"2284":{"keys":["answer","source"],"sha256":"dfae50a1850d9f563f2d12ce16ea79f9ed244e611f1d2cfb33eb24cf5ed038de","c":1796609990333},"2285":{"keys":["answer","source"],"sha256":"32ac2a4c9a593799778e55e3b874d1afc1ef717c8d807c16989af9f0e4edd5f6","c":1796609993098},"2286":{"keys":["answer","source","title"],"sha256":"b4dfe18dd2032b2314e9e88709bcc386b31147e0030d1ec093b5d9e8d4562703","title":"片元着色器重复采样 16 次导致移动端帧率下降，如何在明确画质约束下优化？","c":1796609994939},"2291":{"keys":["source","title"],"sha256":"5855537603330226edf2dbe87fe5c9e35e23edf6a5153a7713dde7a11d6abe4a","title":"一份故障复盘同时给值班同学和负责人看，怎样兼顾快速行动与深度归因而不写成流水账？","c":1796610038417},"2294":{"keys":["source"],"sha256":"7f8567eeba4a2704648e0f64900e84ea0b73ddb4402d126a18337d6875741093","c":1797484794064},"2295":{"keys":["source"],"sha256":"acd3485934a1bc214f27dcd62cd615019be837699e6b2b5b60c3f7459021492f","c":1797484794064},"2296":{"keys":["source"],"sha256":"27dd272c20811656d2b74a12705e90acad64f41f247d7cb7fe112675561c4a22","c":1797484794064},"2297":{"keys":["source"],"sha256":"48c9237440475a10f77f94de55507c6e296a484698bb4e1039fca8cf9d9e670f","c":1797484794064},"2298":{"keys":["source"],"sha256":"48c9237440475a10f77f94de55507c6e296a484698bb4e1039fca8cf9d9e670f","c":1797484794064},"2299":{"keys":["source"],"sha256":"be0289db0e34cd5146a71b60805f59371cda562087f4239ce2278a03f8d87ec2","c":1797484794064},"2300":{"keys":["source"],"sha256":"45e0c37ae99c0be6c94a079e166f04059394e9f216180f634d98ab0dee07544a","c":1797484794064},"2302":{"keys":["source"],"sha256":"d28754aae256829a12c5ad4ea4cadd35096c2a017278b115b2256ae2e054f8b4","c":1797484794064},"2303":{"keys":["source"],"sha256":"d69d3d8b76001aca7f554c4e1bc0260f7e6ebce551e8422adb34515445436016","c":1797484794064},"2304":{"keys":["source"],"sha256":"47d4993940974828d0f4cdc42fd0a706a0e445bbcf8d57863b0dd37f61261970","c":1797491927914},"2305":{"keys":["source"],"sha256":"f8a6e3d4f7e5d8d7f2c4a3fd4d104f1a337563d3e170eac4f007e1f822872425","c":1797491927914},"2306":{"keys":["source"],"sha256":"b36c08f962a7b23474ea83668c4ade2c2d9b58161a68f03a2e570c9d6552143f","c":1797491927914},"2307":{"keys":["source"],"sha256":"8e7e24a7a8e05195a38f2a444bdc38de1133a223695447944eb6d838ad73dd29","c":1797491927914},"2308":{"keys":["source"],"sha256":"424a0627e1ec7843e7476c8390471feebd8cdc423c532d6502662652b46e4391","c":1797491927914},"2309":{"keys":["answer","source"],"sha256":"4bdb5d4067b26a3a2400d8b6b969740ad97f8e2906e0fe583d1a464b24c28b0e","c":1797491927914},"2310":{"keys":["source"],"sha256":"d4e02b9f3652d052a226d1727a82ff2192b579f0e88146047c7d71a8dd0c4a2d","c":1797491927914},"2311":{"keys":["source"],"sha256":"9205f419160f667504c666fa9df1a6a4d7a244659d23c951764e32eba34b0d43","c":1797491927914},"2312":{"keys":["source"],"sha256":"663719e6a3a2b341e00bbac0306944cce919750b07e310d708ed234e575dffad","c":1797491927914},"2313":{"keys":["source"],"sha256":"d69d3d8b76001aca7f554c4e1bc0260f7e6ebce551e8422adb34515445436016","c":1797491927914},"2315":{"keys":["source"],"sha256":"858a12e8c623989586d21390c42d19189c473e245b545bf037ed10885d2a3518","c":1797491927914},"2316":{"keys":["source"],"sha256":"04160d1298abf86e81a99f278099f67e9aff0cafc3d3b98f5fbaae52625d8ed5","c":1797491927914},"2317":{"keys":["answer","source"],"sha256":"7c8502708c920e0d113a5f730b20f8bddbec2d808a1604841271b7a28b1d07f3","c":1797491927914},"2330":{"keys":["answer","source"],"sha256":"5b4a6778f29d9781e266eb22ef388f569069349efa31bfb11fd9574295de8179","c":1797598026933},"2332":{"keys":["source"],"sha256":"acd3485934a1bc214f27dcd62cd615019be837699e6b2b5b60c3f7459021492f","c":1797598026933}},"oldSeed":{"636a3005589be420a2f87469311f50cb21f584b5162165fffcb769fb0d78b917":{"id":2,"title":"String、StringBuffer、StringBuilder 有什么区别？","type":"简答题"},"321db7e925577abc0bd8c6ca7a0b6e6b3cbb9041531425fe2e24408af843e499":{"id":3,"title":"Java 集合框架中 ArrayList 与 LinkedList 的区别？","type":"简答题"},"8ae21026f5b45b246ed67de43110ff7537e2bc5757bc81116ce3601203ef7189":{"id":5,"title":"volatile 关键字的作用是什么？它能保证原子性吗？","type":"简答题"},"2505da690e4b4825f03bee49e24e5bb4b7c3f33a1396a5ec56f91ed94eeabc2e":{"id":6,"title":"synchronized 与 ReentrantLock 的区别？","type":"简答题"},"bec7fd7357679c7cf9daabb66dbec21f633b318d0cb4d86f2095c3561d7e8bcf":{"id":7,"title":"Java 反射是什么？有哪些应用场景与风险？","type":"简答题"},"9ccd32d95e538907cb00d24ce062d749122d1ab1b9aacc35bee968f9d458ac00":{"id":8,"title":"讲讲 Java 的四种引用类型及其用途。","type":"简答题"},"78da665ac5a6a173723b7743e6b740d680ebbf9996cd5e4e7af78ee55d43b8e8":{"id":9,"title":"什么是 Java 内存模型（JMM）？happens-before 原则是什么？","type":"简答题"},"09c15fcae1bad968f6cac87dadb96701182fe53f8d23128064bf6e128f788229":{"id":10,"title":"设计一个线程安全的单例（双重检查锁）。","type":"编程题"},"e3233803297b26231ea5e652f6158017def57dd3d016bc794ede1a2fcc44b5d9":{"id":12,"title":"解释 Python 的 GIL 是什么，对多线程有什么影响？","type":"简答题"},"37a9b758e1c58ca9026ece10f16a111a3c240bcb6c5b613cd0b8de104dfb08cb":{"id":13,"title":"Python 装饰器原理与示例。","type":"编程题"},"3dc79334461e1b63df565c341b495ef7b337f88709b065a99537df56ad0ff9de":{"id":14,"title":"Python 中深拷贝与浅拷贝的区别？","type":"简答题"},"00d0995ae76736d60643fa0937ca211d0b6fca423e3a77c460f291338eb90ff1":{"id":15,"title":"解释 Python 的迭代器与生成器。","type":"简答题"},"18d0abf0ace30a51554de2c4ef621f34537015a60db9de00537be3525cd1c957":{"id":16,"title":"var、let、const 的区别？","type":"简答题"},"e610ff2dc684e03877bf39ceac747a820d879fe1deb3b2b7eef38cd29571af6a":{"id":17,"title":"JavaScript 闭包为何能让两个计数器各自记住状态？","type":"简答题"},"01583195075fc6cdb4c67eab5f6b9c0b68b839dc3eb76217d51703b3fa804063":{"id":18,"title":"事件冒泡与事件委托是什么？","type":"简答题"},"1a5aa6273ca6e103a9af8e6184d925bb51d537048173f99596a39abcd3b81efc":{"id":19,"title":"Promise 与 async/await 的区别与联系？","type":"简答题"},"bc23eaa046f5ec457f81fb9a51ef0b6f4484fd0bee32970635557dbb39a0dad2":{"id":20,"title":"什么是防抖（debounce）和节流（throttle）？","type":"编程题"},"1dd865b4a429ad1f3409f520e45d1f3a4ab28f2fbc41348ae0b972de65508e6e":{"id":21,"title":"CSS 盒模型与 BFC 是什么？","type":"简答题"},"e9a7307513439d7dba661ecc95157ac57e13d47f721aa10d5fd00376795c3ad0":{"id":22,"title":"Flex 布局常用属性与两端对齐怎么写？","type":"简答题"},"b79aa274a619d1f811682ed6dd50fb8cb7ecdc868b9e51f4e490aea4ade74a75":{"id":23,"title":"浏览器从输入 URL 到页面展示发生了什么？","type":"简答题"},"45980810056cec5b1973e5e6d7b960198d4bb0cef15b0bdcf056b720a571f26e":{"id":24,"title":"什么是跨域？如何解决？","type":"简答题"},"01c428564a7d19d44c657946fa7d8bdef7b315d0ec0d9efb12797bbf69315e71":{"id":25,"title":"localStorage、sessionStorage、cookie 的区别？","type":"简答题"},"c34976a8e4b0079a0a3a619e3c58d521a55008af55a117dfe7b581dd87abc2a5":{"id":26,"title":"Vue3 的响应式原理是什么？与 Vue2 有何不同？","type":"简答题"},"fe037b544cca156df1dd071159d08aab6eb4cadcdba8e47ef8a9c885bd18e779":{"id":27,"title":"Vue 中 key 的作用是什么？为什么列表要用 key？","type":"简答题"},"18402fa5246cda68aff21e101955efd65d2f321e6617b7e5bcd3ad4d0f8dd7e1":{"id":28,"title":"React 中 useEffect 的依赖数组怎么用？","type":"简答题"},"cfebfbd2c24562f7a975349eb87171a5150d5be2ac2be97e96fa4797d83ea770":{"id":29,"title":"Vue 与 React 的核心差异有哪些？","type":"开放讨论题"},"518136384a02acb60282ea6d41ac788a31139accd1b74208ef5eede1dd8fa3bd":{"id":30,"title":"什么是虚拟 DOM？它一定比直接操作 DOM 快吗？","type":"开放讨论题"},"b1f272c59ea61fdac8225e160676e534ca35ed2454c09e390d587bbc327161a2":{"id":31,"title":"MySQL 索引为什么用 B+ 树而不是 B 树或 Hash？","type":"简答题"},"ec8fbe4fbeff575fa95d3f56dc6def620c1bcc99535dd94e300d7f543b9df06a":{"id":32,"title":"什么是回表？什么是覆盖索引？","type":"简答题"},"c5b959ce0db20a890ceb131eafb89dc578227f644730a33878d3b575615878fd":{"id":33,"title":"MySQL 事务的 ACID 与隔离级别？","type":"简答题"},"5501d6608c3cec8077086494e997b24a6598be037a8954701ad1643af699c460":{"id":34,"title":"什么是最左前缀原则？","type":"简答题"},"c5af82dd2f1165c59561f80883de22b5bb2a537f3dac84beaf78c5e3cdf5d7e5":{"id":35,"title":"如何排查慢 SQL？","type":"故障排查题"},"9ccfbaf5be7935a6f83e96af8ece47fc4104a52645fef0ca06e76e53c58c546a":{"id":38,"title":"char 与 varchar 的区别？怎么选？","type":"简答题"},"4853a4e9c036f1391dda41cf2e31bb3554ef2187324b937d6b69917536a46faa":{"id":40,"title":"Redis 常见数据类型及使用场景？","type":"简答题"},"05a93c8d73e3bbd781551974b4209beb70714abef9cc073ff2c1e98441136a00":{"id":44,"title":"什么是缓存与数据库一致性问题？如何保证？","type":"场景题"},"39aaa4dc36a7c83a6c0b63e89267d07395b6a04fdd395f5efb98c762db712ae6":{"id":45,"title":"Redis 跳表（zset）的原理？","type":"简答题"},"630b2c5e211a42ae0a09bc7de510fbddbb338bb9225e761df63429d8c6a6023d":{"id":46,"title":"如何使用 Redis 做限流？","type":"场景题"},"53b584c64bb263d70bbeba00af88af3d502f3e91e37941e0baf734f2c182ad95":{"id":47,"title":"如何查看 Linux 系统的 CPU、内存、磁盘使用情况？","type":"简答题"},"41b73f1a1b83c824b02fdf8e6fe2737c63a423b5bfa73d11e31bc0c6add602e3":{"id":48,"title":"chmod 755 是什么含义？","type":"简答题"},"87be845a83aaefc4122e1d633965a97b2a265552f8b500b8d66a726663b4d2d0":{"id":49,"title":"如何排查一个端口被占用、服务起不来的问题？","type":"故障排查题"},"a6f629f66fe378b1d51c0494e817d1e48c7d98c117ac64fb99571902ca67fe77":{"id":50,"title":"grep / awk / sed 的常见用法？","type":"简答题"},"160bbfa141b0c5d987e784ace56f5a0d3ad6c0598a5ccaa5737c82b8ba5d96cc":{"id":51,"title":"如何用 crontab 定时执行脚本？","type":"简答题"},"ccc09d2883ffddc27be98a30258b807748249e89d24bd7ba23422d74103b33c0":{"id":52,"title":"Docker 镜像与容器的区别？","type":"简答题"},"db4cf6a32b64b62dad36f6e6a98649b85f93cef8736bf24cbf4db193ca008a46":{"id":53,"title":"Dockerfile 最佳实践有哪些？","type":"简答题"},"aa28e33193eb8f25dce3cb8097bde1c1d28b2d192701b9aa9fbf78e022b65f46":{"id":54,"title":"Kubernetes 的核心组件有哪些？","type":"简答题"},"768ee7dd349064ff481d516d9ee4dbf6d4688e7ab9985479362dd3f3c69d2592":{"id":55,"title":"Pod、Deployment、Service 的关系？","type":"简答题"},"fb055aaf257bb1e215dcbc0838d9437fd01b958f0c82510579f82042a4cd698b":{"id":57,"title":"K8s 的 liveness 与 readiness 探针区别？","type":"简答题"},"5d451259e5a06bbe8d6650b3749e67b4761a4e2905641ce021a3ecc944b52be7":{"id":58,"title":"什么是 Helm？解决什么问题？","type":"简答题"},"9451c53e236df11a67920191b662195864030ff58e0d5dacbe8020c75a13ea96":{"id":59,"title":"如何实现 K8s 的滚动更新与回滚？","type":"场景题"},"e1830d07141f94fdde5c03cb576e70092778a90694996b2edfda751047b96505":{"id":60,"title":"TCP 三次握手与四次挥手的过程？","type":"简答题"},"1aabe9ecd248a41f2ea4163392784603a44ea551cc335053cbe9b20f2aa3cf45":{"id":61,"title":"TIME_WAIT 的作用与过多怎么办？","type":"简答题"},"8f5f6300063dac2e9058832a84a5597030009032361b6c85c51c9ecca08f89d8":{"id":62,"title":"HTTP 与 HTTPS 的区别？HTTPS 的握手过程？","type":"简答题"},"e46aa01d1bce6f1350c82cd0725cbdc3cd67120d78538c4ca264bc4744b6a393":{"id":63,"title":"GET 与 POST 的区别？","type":"简答题"},"c33b9309a1d817ddad472746b6de9b1e167312b81eb70839f30ccb1b91f69b3c":{"id":64,"title":"浏览器同源策略下，如何解决跨域资源共享？","type":"简答题"},"99d254f203633aa56ab3f754813237b0b674fee64a1d9d2e338d8d5be66966c6":{"id":66,"title":"什么是时间复杂度与空间复杂度？","type":"简答题"},"b14adbbcbd3725ea22d064f4635f4a0212cc96192c69dfad4118ddcdc0ce88b5":{"id":67,"title":"快速排序的思想与最坏情况？","type":"简答题"},"dc764c66e26e81e3702f96a6dcf0822b5bea3e2c63fe1a7165cab894380a2e94":{"id":68,"title":"哈希表冲突的解决方法？","type":"简答题"},"e0f871924a0d7050c974a5955453a672f1de8e76dba3934ad40bbfcff7abec72":{"id":69,"title":"二叉树、二叉搜索树、平衡二叉树、红黑树的关系？","type":"简答题"},"1a6c2ad96930039d4ecd8e3c1fcc722e90085c71353666ee8332a2895d54c236":{"id":70,"title":"什么是递归？写阶乘并说明栈溢出风险。","type":"编程题"},"61f28cd497c8571166dbf7ce23502a5a4baba348fc2b5e55a671e145d8bad0f9":{"id":71,"title":"如何判断链表是否有环？","type":"编程题"},"48f8943942ffc5f11f57107c678ad937ac780f68017e6ab0a19e9138ea70f97e":{"id":72,"title":"Top K 问题（最大 K 个数）有哪些解法？","type":"简答题"},"b38c6447c0990f5a7943a01f13530e9c960b5a24dcb530c71789c819314dac7a":{"id":73,"title":"Spring Boot 自动配置原理（@SpringBootApplication）？","type":"简答题"},"0dbbff0f6d700f1c2bd62b3e028ce7a2c4e4078fe88a786124d088a66768dbfd":{"id":74,"title":"Spring 的 IOC 与 DI 是什么？","type":"简答题"},"09ee006b2e59eadb159ddf9c013462a98f84eed2daaab6548884d3aa6231c684":{"id":75,"title":"Spring Bean 的作用域与生命周期？","type":"简答题"},"c4377c714fbd1db77c38a68d6079511a2c3953aefa2217b792a4c88b1f954292":{"id":76,"title":"Spring 事务传播行为有哪些？","type":"简答题"},"654098df2fbb64314cfde71fe379ea63ae4e9a80c2695386bd3801612f109393":{"id":77,"title":"@Transactional 失效的常见场景？","type":"简答题"},"592986a63cb5655a8862ba7d5022a2536c7c04390b736a8fddedf6bb3dc6980f":{"id":78,"title":"Spring Boot 中如何处理全局异常？","type":"简答题"},"1b12e4d5d34098ff774ad6756fabe5a7d9ecd3af0b322c70cdebebb90bf9f25e":{"id":79,"title":"MyBatis 中 #{} 与 ${} 的区别？","type":"简答题"},"f07236a7d9ec53ad9b655c71354da69de8bd9fb85128fb33d430b2d38ddde35c":{"id":80,"title":"Kafka 的核心概念有哪些？","type":"简答题"},"ad145d62ee4e28e719e914bd5412b889f8ed75205e3584eafaf159208d172def":{"id":81,"title":"Kafka 如何保证消息不丢失？","type":"简答题"},"3339b66eb39eeb735a8511f624b551e1d968cfd5fe4d265a3e69704ccdd15752":{"id":82,"title":"Kafka 消费组重平衡（rebalance）是什么？","type":"简答题"},"973262cc58e3c3395611d58d14d07e49485093c3af35556c201a2a838a33a8e9":{"id":83,"title":"Kafka 为什么吞吐高、速度快？","type":"简答题"},"ff538d48464576db373d1bfc318b09006e162454cb2549961ea7bdfaca0d0dbb":{"id":84,"title":"Kafka 与 RabbitMQ 如何选型？","type":"开放讨论题"},"43561e1bc69c22ffbc104c37787cea71947f2afd9fcd73f6d3654d1bd64f75c7":{"id":85,"title":"Transformer 的 Self-Attention 原理是什么？","type":"简答题"},"7412bd38b553609af416003c56bd32c3e599f770989527a8bab565a05c42980b":{"id":86,"title":"什么是 RAG（检索增强生成）？典型流程？","type":"简答题"},"01c3fc2128d3447e526514fe8f3b18e56c61444639377ffb327cb3b0d0cd5456":{"id":88,"title":"模型微调（Fine-tuning）与 RAG 如何选？","type":"开放讨论题"},"8c6588f5d021a049c48dbeef87a43c0028b4d4eace1e91d39fc6cdc882138783":{"id":89,"title":"向量数据库在 AI 应用中起什么作用？","type":"简答题"},"acdc4c286660f386c23a85c818a07e0f50698a5f2fa85f1c3fec28954554baa7":{"id":92,"title":"你最大的优点和缺点是什么？","type":"开放讨论题"},"7336ae237fa60703dc8660945f0388916d23b80a75c7869b67a5029d24b3ddb4":{"id":93,"title":"遇到与同事/领导的技术分歧怎么处理？","type":"场景题"},"27192cbcaaa320073ddaf17f25dca5d2710a07a7874c3aef00c9822029779d94":{"id":95,"title":"你为什么想离开上一家公司？","type":"开放讨论题"},"c4b7fbe9640124ee8c514cf079d4b4ed8114814e16701966eccf203caf0c2852":{"id":96,"title":"你期望的薪资是多少？如何谈薪？","type":"开放讨论题"},"418e82e05fd5baf47acf29e3e1f2115f8875d1ac4f9c2381450d62cf62e64c2f":{"id":97,"title":"项目中你遇到的最大困难是什么？怎么解决的？","type":"场景题"},"d184f0bc96fb5740e5776d82e569847e3208d7043f752a8be49ce9a87666ceef":{"id":98,"title":"你如何看待加班？","type":"开放讨论题"},"0b71236fde6e37920b2f097f7159a573a6be7ea0077801c6d36397faf5f19271":{"id":99,"title":"你有什么想问我们的？","type":"开放讨论题"}},"metaSha256":"eb5e97dfcfdbd440b96f60f496b354eafd6a24909377841bf978bde5c6877580","metaCount":441}/*END_PUBLIC_QUESTION_CACHE_FENCE*/;
  S.qualityPolicy=qualityPolicy;
  const pendingMessage="本题已校订，正在等待新版题干和参考答案。请联网读取新版，旧答案不会当作新版展示。";
  const revision=id=>qualityPolicy.questions[id]||null;
  S.requiresCurrentQuestion=(id,at)=>Number(at||0)<qualityPolicy.at&&!!revision(id);
  const mask=(q,meta,seed=false)=>({...q,title:meta.title??q.title,type:meta.type??q.type,body:pendingMessage,answer:"",source:"",aiScore:0,reviewedAt:0,firstPrinciples:null,_qualityPending:true,_qualitySeed:seed});
  function officialIdentity(q){const e=revision(q?.id);return !!e&&q.createdAt===e.c;}
  function safeQuestion(q,at,seeds,verified){
    if(!q||q.status!=="published")return q;
    if(q._qualityImported)return {...q,_qualityLocal:true};
    if(!at){
      const seed=seeds?.get(q.id);
      if(seed)return mask(q,seed,true);
    }
    if(!revision(q.id))return q;
    if(!officialIdentity(q))return {...q,_qualityLocal:true};
    // For current or imported epochs the full field hash, rather than a
    // timestamp alone, is what permits an approved question to display.
    return verified?.has(q.id)?q:mask(q,revision(q.id));
  }
  async function readQuestionRows(ids){
    return db.transaction("r",db.questions,db.settings,async()=>{
      const at=await DB.getSetting("cloudSyncedAt");
      const rows=ids?await db.questions.bulkGet(ids):await db.questions.toArray();
      return {at,rows};
    });
  }
  async function digestSeed(q){
    if(!globalThis.crypto?.subtle)return "";
    const text=JSON.stringify([q.title||"",q.body||"",q.answer||""]);
    const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text));
    return [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,"0")).join("");
  }
  async function seedMatches(rows,at){
    const matches=new Map();
    if(at)return matches;
    // Exact retired public seed fingerprints only. Never mask a different
    // personal/local item merely because its generated ID happens to coincide.
    await Promise.all(rows.filter(q=>q&&q.status==="published"&&(q.source||"seed")==="seed").map(async q=>{
      try{const m=qualityPolicy.oldSeed[await digestSeed(q)];if(m)matches.set(q.id,m);}catch(_){}
    }));
    return matches;
  }
  const checkedLocal=new Map();
  function canonicalQuality(v){
    if(v===null||typeof v!=="object")return JSON.stringify(v);
    if(Array.isArray(v))return "["+v.map(canonicalQuality).join(",")+"]";
    return "{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+canonicalQuality(v[k])).join(",")+"}";
  }
  async function checkLocalQuality(rows,at){
    const verified=new Set();
    if(at&&Number(at)<qualityPolicy.at)return verified;
    const candidates=rows.filter(q=>q?.status==="published"&&!q._qualityImported&&officialIdentity(q)&&!!q.answer);
    const encoder=new TextEncoder();
    for(let i=0;i<candidates.length;i+=32)await Promise.all(candidates.slice(i,i+32).map(async q=>{
      const e=revision(q.id),fields=Object.fromEntries(e.keys.map(k=>[k,q[k]]));
      try{
        if(!q.answer||e.keys.some(k=>typeof fields[k]==="undefined")||!globalThis.crypto?.subtle)return;
        const raw=canonicalQuality(fields),old=checkedLocal.get(q.id);
        if(old?.raw===raw){if(old.ok)verified.add(q.id);return;}
        const bytes=await crypto.subtle.digest("SHA-256",encoder.encode(raw));
        const ok=[...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,"0")).join("")===e.sha256;
        checkedLocal.set(q.id,{raw,ok});if(ok)verified.add(q.id);
      }catch(_){}
    }));
    return verified;
  }
  async function safeRows(pack){
    const seeds=await seedMatches(pack.rows,pack.at),verified=await checkLocalQuality(pack.rows,pack.at);
    return pack.rows.map(q=>safeQuestion(q,pack.at,seeds,verified));
  }
  S.publicQuestionView=async(q,at)=>(await safeRows({rows:[q],at}))[0];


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
    S.fuse = Search.lazy(S.questions); // Build the exact original Fuse index only on the first real search of this data generation.
    S.weakCount=weakCount;
  };

  S._computeCounts = function () {
    S.catCounts = {}; S.catDirect = {};
    S.questions.forEach(q => {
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
    return S.questions.filter(q => S.matchPosition(q, target)).length;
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
  S.getQuestion = async function (id) { return (await safeRows(await readQuestionRows([id])))[0]; };
  S.getEditingQuestion=async function(id){return window.Auth?.isAdmin?.()?await db.questions.get(id):null;};
  S.allQuestions = () => S.questions;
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
      if(!w.dueAt){w.box=0;w.dueAt=(w.createdAt||now)+S.EBBS[0];db.weakBank.update(w.id,{box:0,dueAt:w.dueAt});}
      if(!q||q.status!=="published")continue;
      w._q=q;(w.dueAt<=now?due:upcoming).push(w);
    }
    due.sort((a,b)=>a.dueAt-b.dueAt);upcoming.sort((a,b)=>a.dueAt-b.dueAt);
    return {due,upcoming};
  };
  S.weakGrade = async function (qid, ok) {
    const w = await db.weakBank.where("questionId").equals(qid).first();
    if (!w) return;
    const now = Date.now();
    if (ok) { const nb = Math.min((w.box || 0) + 1, S.EBBS.length - 1); await db.weakBank.update(w.id, { box: nb, dueAt: now + S.EBBS[nb], lastOkAt: now, updatedAt: now }); }
    else await db.weakBank.update(w.id, { box: 0, dueAt: now + S.EBBS[0], updatedAt: now });
  };
  S.incViews = async function (qid) { const q=await db.questions.get(qid);if(q){const views=(q.views||0)+1;await db.questions.update(qid,{views});const local=S.questions.find(row=>row.id===qid);if(local)local.views=views;} };

  /* 题目版本与 CRUD */
  S.addQuestion = async function (data) {
    const now = Date.now();
    const id = await db.questions.add({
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
    });
    return id;
  };
  S.updateQuestion = async function (id, data) {
    if (data.type) data = { ...data, type: Search.questionType(data.type) };
    const old = await db.questions.get(id);
    if (old) {
      const v = (await db.questionVersions.where("questionId").equals(id).count()) + 1;
      await db.questionVersions.add({ questionId: id, version: v, snapshot: old, createdAt: Date.now() });
      if (data.positionIds) {
        const removedPositionIds = [...new Set([...(old.removedPositionIds || []), ...(old.positionIds || [])])]
          .filter(pid => !data.positionIds.includes(pid));
        data = { ...data, removedPositionIds };
      }
    }
    await db.questions.update(id, Object.assign({}, data, { updatedAt: Date.now() }));
  };
  S.deleteQuestion = async function (id) {
    await db.questions.delete(id);
    await db.questionVersions.where("questionId").equals(id).delete();
  };
  S.duplicateQuestion = async function (id) {
    const q = await db.questions.get(id);
    if (!q) return null;
    const now = Date.now();
    const copy = Object.assign({}, q);
    delete copy.id;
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
    await db.questions.update(v.questionId, Object.assign({}, snap, { id: v.questionId, updatedAt: Date.now() }));
  };

  /* 分类 / 岗位 管理 */
  S.addCategory = async function (parentId, data) {
    const siblings = S.childrenOf(parentId);
    return await db.categories.add({
      parentId: parentId || 0, name: data.name, icon: data.icon || "📁", era: data.era || "",
      description: data.description || "", sort: siblings.length, depth: parentId ? (S.catMap.get(parentId).depth + 1) : 0, status: "active"
    });
  };
  S.updateCategory = async function (id, data) { await db.categories.update(id, data); };
  S.deleteCategory = async function (id) {
    const cnt = S.catCounts[id] || 0;
    if (cnt > 0) return { error: "hasQuestions", count: cnt };
    // 递归删子分类
    const kids = S.childrenOf(id);
    for (const k of kids) { const r = await S.deleteCategory(k.id); if (r && r.error) return r; }
    await db.categories.delete(id);
    return { ok: true };
  };
  S.addPosition = async function (data) {
    const categoryId = data.categoryId != null ? data.categoryId : null;
    const category = categoryId != null ? (S.catName(categoryId) || data.category || "") : (data.category || "");
    return await db.positions.add({ name: data.name, direction: data.direction || "", stage: data.stage || "未分类", tag: data.tag || "", category: category, categoryId: categoryId, description: data.description || "", demand: data.demand || "中", sort: 0, status: "active" });
  };
  S.updatePosition = async function (id, data) {
    if (data.categoryId != null) data.category = S.catName(data.categoryId) || data.category || "";
    await db.positions.update(id, data);
  };
  S.deletePosition = async function (id) { await db.positions.delete(id); await db.positionSkills.where("positionId").equals(id).delete(); };
  S.addPositionSkill = async function (data) { return await db.positionSkills.add(data); };
  S.deletePositionSkill = async function (id) { await db.positionSkills.delete(id); };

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
