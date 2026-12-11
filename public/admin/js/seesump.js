import { fetchseesump,sendfood,to2, updatesumpuser, imgsrc } from "../../database/api.js";

let udata;
let sumpdata;
let scrollst =[0,0];
function createseeupopup(){
    const popup = document.createElement('div');
    popup.classList.add('popup');
    document.querySelector('body').append(popup);
    
    const content = `<div class="cont">
            <div class="user">
                <div class="userhead" style="display: flex;justify-content: space-between;width: 100%;margin-bottom: 2rem;">
                    <h1>ผู้ดูแลบ่อ</h1>
                    <button class="btn">
                        <svg viewBox="0 0 32 32" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:sketch="http://www.bohemiancoding.com/sketch/ns" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <title>plus</title> <desc>Created with Sketch Beta.</desc> <defs> </defs> <g id="Page-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" sketch:type="MSPage"> <g id="Icon-Set-Filled" sketch:type="MSLayerGroup" transform="translate(-362.000000, -1037.000000)" fill="#ffffff"> <path d="M390,1049 L382,1049 L382,1041 C382,1038.79 380.209,1037 378,1037 C375.791,1037 374,1038.79 374,1041 L374,1049 L366,1049 C363.791,1049 362,1050.79 362,1053 C362,1055.21 363.791,1057 366,1057 L374,1057 L374,1065 C374,1067.21 375.791,1069 378,1069 C380.209,1069 382,1067.21 382,1065 L382,1057 L390,1057 C392.209,1057 394,1055.21 394,1053 C394,1050.79 392.209,1049 390,1049" id="plus" sketch:type="MSShapeGroup"> </path> </g> </g> </g></svg>
                        <div>เพิ่มผู้ดูแลบ่อ</div>
                    </button>
                </div>        
            </div>
        </div>`;
    popup.innerHTML=content;
    popup.querySelector('.userhead button').addEventListener('click',e=>{
        createaddupopup();
    });
    udata.forEach(user=>{
        if(user['img']!='-'){
            var content = `
                    <div class="uimg"><img style="width: 100%;height: 100%;object-fit: cover;border-radius: 50%;" src="${imgsrc(user['img'],'img/person-svgrepo-com.png')}" alt=""></div>
                    <div class="udata">
                        <h1 class="uname">${user['title']} ${user['name']} ${user['surname']}</h1>
                        <div style="display: flex;gap: 10px;"><h2 class="username">username : </h2><h2 style="font-weight: 400;">${user['username']}</h2></div>
                        <div class="udel">นำออกจากบ่อ</div>
                    </div>
                `;
        }else{
            var content = `
                    <div class="uimg"><img style="width: 100%;height: 100%;object-fit: cover;border-radius: 50%;" src="img/person-svgrepo-com.png"></div>
                    <div class="udata">
                        <h1 class="uname">${user['title']} ${user['name']} ${user['surname']}</h1>
                        <div style="display: flex;gap: 10px;"><h2 class="username">username : </h2><h2 style="font-weight: 400;">${user['username']}</h2></div>
                        <div class="udel">นำออกจากบ่อ</div>
                    </div>
                `;
        }
        
        
        if(user['sump']==sumpdata['id']){
            const banner= document.createElement('div');
            banner.classList.add('ubanner');
            banner.innerHTML = content;
            banner.id=user['id'];
            
            banner.querySelector('.udel').addEventListener('click',async e=>{
                const popup = document.createElement('div');
                    popup.classList.add('popup');
                    popup.addEventListener('click',e=>{
                        if(e.target.classList[0]=='popup'){
                            e.target.remove();
                        }
                    });
                    popup.innerHTML =` 
                    <div class="cont" style="height:10rem;">
                        <div class="header header1"><h1>คุณต้องการลบ ${user['name']} ออกจากบ่อนี้?</h1></div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr;gap: 10px;margin-top: 2rem;height: 2.5rem;">
                            <button class="yesbt">ตกลง</button>
                            <button class="nobt">ยกเลิก</button>
                        </div>
                    </div>
                `;
                    popup.querySelector('.yesbt').addEventListener('click',async e=>{
                        await updatesumpuser(user['id'],'-');
                        popup.click();
                        window.location.reload();
                    });
                    document.querySelector('body').append(popup);
                    popup.querySelector('.nobt').addEventListener('click',async e=>{
                        popup.click();
                    });
            });
            
            popup.querySelector('.cont').append(banner);
            
            
        }

    });
            popup.addEventListener('click',e=>{
                if(e.target==popup){
                    e.target.remove();
                }
            });

}

function createaddupopup(){
    const popup = document.createElement('div');
    popup.classList.add('popup');
    document.querySelector('body').append(popup);
    
    const content = `<div class="cont" style='width:100%; max-width:500px;'>
            <div class="user">
                <div class="userhead" style="display: flex;justify-content: space-between;width: 100%;margin-bottom: 2rem;">
                    <h1>เพิ่มผู้ดูแลบ่อ</h1>
                    
                </div>        
            </div>
        </div>`;
    popup.innerHTML=content;
    udata.forEach(user=>{
        if(user['img']!='-'){
            var content = `
                    <div class="uimg"><img style="width: 100%;height: 100%;object-fit: cover;border-radius: 50%;" src="${imgsrc(user['img'],'img/person-svgrepo-com.png')}" alt=""></div>
                    <div class="udata">
                        <h1 class="uname">${user['title']} ${user['name']} ${user['surname']}</h1>
                        <div style="display: flex;gap: 10px;"><h2 class="username">username : </h2><h2 style="font-weight: 400;">${user['username']}</h2></div>
                        <div class="udel" style="color:#2a7de1">เพิ่มเข้าบ่อนี้</div>
                    </div>
                `;
        }else{
            var content = `
                    <div class="uimg"><img style="width: 100%;height: 100%;object-fit: cover;border-radius: 50%;" src="img/person-svgrepo-com.png"></div>
                    <div class="udata">
                        <h1 class="uname">${user['title']} ${user['name']} ${user['surname']}</h1>
                        <div style="display: flex;gap: 10px;"><h2 class="username">username : </h2><h2 style="font-weight: 400;">${user['username']}</h2></div>
                        <div class="udel" style="color:#2a7de1">เพิ่มเข้าบ่อนี้</div>
                    </div>
                `;
        }
        
        
        if(user['sump']!=sumpdata['id']){
            const banner= document.createElement('div');
            banner.classList.add('ubanner');
            banner.id=user['id'];
            banner.innerHTML = content;
            popup.querySelector('.user').append(banner);            
            const use = document.querySelector('.popup');

            banner.addEventListener('click',async e=>{
                if(user['sump']!='-'){
                    const popup = document.createElement('div');
                    popup.classList.add('popup');
                    popup.addEventListener('click',e=>{
                        if(e.target.classList[0]=='popup'){
                            e.target.remove();
                        }
                    });
                    popup.innerHTML =` 
                    <div class="cont" style="height:10rem;">
                        <div class="header header1"><h1>คุณต้องการย้าย ${user['name']} ไปในบ่อนี้?</h1></div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr;gap: 10px;margin-top: 2rem;height: 2.5rem;">
                            <button class="yesbt">ตกลง</button>
                            <button class="nobt">ยกเลิก</button>
                        </div>
                    </div>
                `;
                    popup.querySelector('.yesbt').addEventListener('click',async e=>{
                        const id = sumpdata['id'];
                        const uid= user['id'];
                        document.querySelector(".loading").style.display="none";

                        await updatesumpuser(uid,id);
                        popup.click();
                        window.location.reload();
                    });
                    document.querySelector('body').append(popup);
                    popup.querySelector('.nobt').addEventListener('click',async e=>{
                        popup.click();
                    });
                    
                }else{
                    const popup = document.createElement('div');
                    popup.classList.add('popup');
                    popup.addEventListener('click',e=>{
                        if(e.target.classList[0]=='popup'){
                            e.target.remove();
                        }
                    });
                    popup.innerHTML =` 
                    <div class="cont" style="height:10rem;">
                        <div class="header header1"><h1>คุณต้องการเพิ่ม ${user['name']} ไปในบ่อนี้?</h1></div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr;gap: 10px;margin-top: 2rem;height: 2.5rem;">
                            <button class="yesbt">ตกลง</button>
                            <button class="nobt">ยกเลิก</button>
                        </div>
                    </div>

                `;

                    document.querySelector('body').append(popup);
                    popup.querySelector('.yesbt').addEventListener('click',async e=>{
                        const id = sumpdata['id'];
                        const uid= user['id'];
                        document.querySelector(".loading").style.display="flex";

                        await updatesumpuser(uid,id);
                        popup.click();
                        window.location.reload();
                    });
                    popup.querySelector('.nobt').addEventListener('click',async e=>{
                        popup.click();
                    });

                }
            });
        }

    });
            popup.addEventListener('click',e=>{
                if(e.target==popup){
                    e.target.remove();

                }
            });
}

function scroll(e){
    const lay = document.querySelector('.table');

    let mousestart=[e.clientX,e.clientY];
    
    
    let scroll = [lay.scrollLeft,lay.scrollTop];
    function scrollone(e){
        const mousenew = [e.clientX-mousestart[0],e.clientY-mousestart[1]];
        lay.scrollTo(scroll[0]-mousenew[0],scroll[1]-mousenew[1]);
        mousestart=[e.clientX,e.clientY];
        scroll = [lay.scrollLeft,lay.scrollTop];
        scrollst=scroll;
    }
    function scrolltwo(e){
        lay.removeEventListener('mousemove',scrollone);
        document.querySelector('body').addEventListener('mouseup',scrolltwo);
    }
    lay.addEventListener('mousemove',scrollone);
    document.querySelector('body').addEventListener('mouseup',scrolltwo);
}


async function main(){
    document.querySelector(".loading").style.display="flex";

    const sumpid = new URLSearchParams(location.search).get('id') || sessionStorage.getItem('sump');
    if(!sumpid){window.location='index.html';return;}
    let data = await fetchseesump(sumpid);
    document.querySelector('.nav h1').innerHTML = `บ่อ ${data['sump']['name']}`;
    if(data['weeklytable'].length!=0){
        document.querySelector('.bottomnav h1').innerHTML = `ฟาร์ม ${data['sump']['farm']['name']} พื้นที่ ${data['sump']['data']['area']} ไร่ (ไซส์ ${data['weeklytable'][data['weeklytable'].length-1]['size']})`;

    }
    else{
    document.querySelector('.bottomnav h1').innerHTML = `ฟาร์ม ${data['sump']['farm']['name']} พื้นที่ ${data['sump']['data']['area']} ไร่ (ไซส์ -)`;

    }

    document.querySelector('.header').innerHTML=`<div class="detail"><div class="name">ฟาร์มเพาะ</div><input type="text" class="inp" value="${data['sump']['farmp']['name']}"></div>
            <div class="detail"><div class="name">ปล่อย</div><input type="text" class="inp" value="${data['sump']['data']['let']}"></div>
            <div class="detail"><div class="name">ชนิด</div><input type="text" class="inp" value="${data['sump']['spc']['name']}"></div>
            <div class="detail"><div class="name">อาหาร</div><input type="text" class="inp" value="${data['sump']['food']['food']}"></div>`;

    sumpdata=data['sump'];
    udata = data['alluser'];
    data['weeklytable'].forEach(d => {
        const box = document.createElement('tr');
        box.classList.add('data');
        const sd = 50;
        if(data['weeklytable'].indexOf(d)!=0){
            const beforeweek=data['weeklytable'][data['weeklytable'].indexOf(d)-1];
            console.log(Math.floor(to2(beforeweek['food7']/7)/beforeweek['%feed']*100));

            box.innerHTML=`<tr class=" data">
            <td><div>${data['weeklytable'].indexOf(d)+1}</div></td>
            <td><div>${d['pH']}</div></td>
            <td><div>${d['age']}</div></td>
            <td><div>${d['random_num']}</div></td>
            <td><div>${d['random_weight']}</div></td>
            <td><div>${d['size']}</div></td>
            <td><div>${to2(1000/d['size'])}</div></td>
            <td><div>${to2((1000/d['size'])/d['age'])}</div></td>
            <td><div>${to2(((1000/d['size'])-(1000/beforeweek['size']))/7)}</div></td>
            <td><div>${to2(d['food7']/7)}</div></td>
            <td><div>${d['sumfood']}</div> </td>
            <td><div>${Math.floor(Math.floor(to2(d['food7']/7)/d['%feed']*100)*d['size'])}</div></td>
            <td><div>${Math.floor(to2(d['food7']/7)/d['%feed']*100)}</div></td>
            <td><div>${to2(sumpdata['data']['let']/d['size']/100*d['%feed'])}</div></td>
            <td><div>${Math.floor(sumpdata['data']['let']*sd/d['size']/100)-Math.floor(sumpdata['data']['let']*sd/beforeweek['size']/100)}</div></td>
            <td><div>${d['food7']}</div></td>
            <td><div>${d['%feed']}</div></td>
            <td><div>${to2(d['sumfood']/Math.floor(to2(d['food7']/7)/d['%feed']*100))}</div></td>
            <td><div>${Math.ceil(Math.floor(Math.floor(to2(d['food7']/7)/d['%feed']*100)*d['size'])/sumpdata['data']['let']*100)}</div></td> 
            <td><div>${sd}</div></td>
            <td><div>${Math.floor(sumpdata['data']['let']*sd/d['size']/100)}</div></td>
            <td><div>${to2(d['sumfood']/Math.floor(sumpdata['data']['let']*sd/d['size']/100))}</div></td>
            <td><div>${to2(sd*sumpdata['data']['let']/sumpdata['data']['area']/100)}</div></td>
        </tr>`;
        }else{
            box.innerHTML=`<tr class=" data">
            <td><div>${data['weeklytable'].indexOf(d)+1}</div></td>
            <td><div>${d['pH']}</div></td>
            <td><div>${d['age']}</div></td>
            <td><div>${d['random_num']}</div></td>
            <td><div>${d['random_weight']}</div></td>
            <td><div>${d['size']}</div></td>
            <td><div>${to2(1000/d['size'])}</div></td>
            <td><div>${to2((1000/d['size'])/d['age'])}</div></td>
            <td><div>-</div></td>
            <td><div>${to2(d['food7']/7)}</div></td>
            <td><div>${d['sumfood']}</div> </td>
            <td><div>${Math.floor(Math.floor(to2(d['food7']/7)/d['%feed']*100)*d['size'])}</div></td>
            <td><div>${Math.floor(to2(d['food7']/7)/d['%feed']*100)}</div></td>
            <td><div>${to2(sumpdata['data']['let']/d['size']/100*d['%feed'])}</div></td>
            <td><div>-</div></td>
            <td><div>${d['food7']}</div></td>
            <td><div>${d['%feed']}</div></td>
            <td><div>${to2(d['sumfood']/Math.floor(to2(d['food7']/7)/d['%feed']*100))}</div></td>
            <td><div>${Math.ceil(Math.floor(Math.floor(to2(d['food7']/7)/d['%feed']*100)*d['size'])/sumpdata['data']['let']*100)}</div></td> 
            <td><div>${sd}</div></td>
            <td><div>${Math.floor(sumpdata['data']['let']*sd/d['size']/100)}</div></td>
            <td><div>${to2(d['sumfood']/Math.floor(sumpdata['data']['let']*sd/d['size']/100))}</div></td>
            <td><div>${to2(sd*sumpdata['data']['let']/sumpdata['data']['area']/100)}</div></td>
        </tr>`;
        }
        // divisions by a missing %feed / age show "-" instead of NaN / Infinity
        box.querySelectorAll('td div').forEach(div=>{
            if(/NaN|Infinity/.test(div.textContent)) div.textContent='-';
        });
        document.querySelector('tbody').append(box);

    });
    document.querySelector('.table').addEventListener('mousedown',e=>{
        scroll(e);
    });
    document.querySelector('.sum').innerHTML=`รายการทั้งหมด ${data['weeklytable'].length} รายการ`;
    document.querySelector('.seeu').addEventListener('click',e=>{
        createseeupopup();
    });
    document.querySelector('.export').addEventListener('click',()=>{
        const rows = [...document.querySelectorAll('.weekly tr.data')]
            .filter(tr => tr.style.display !== 'none')
            .map(tr => [...tr.querySelectorAll('td')].map(td => {
                const text = td.innerText.replace(/\s*\n\s*/g,' ').trim();
                return text !== '' && !isNaN(Number(text)) ? Number(text) : text;
            }));
        const ws = XLSX.utils.aoa_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'บ่อ '+sumpdata['name']);
        XLSX.writeFile(wb, `บ่อ_${sumpdata['name']}_ฟาร์ม_${sumpdata['farm']['name']}.xlsx`);
    });
    document.querySelector('.print').addEventListener('click',()=>window.print());
    // search box: show only rows that contain the text
    document.querySelector('.src').addEventListener('input',e=>{
        const q = e.target.value.trim().toLowerCase();
        [...document.querySelectorAll('.weekly tr.data')].forEach(tr=>{
            if(tr.classList.contains('dheader')) return;
            tr.style.display = !q || tr.innerText.toLowerCase().includes(q) ? '' : 'none';
        });
    });
    document.querySelector(".loading").style.display="none";

    
}
function createsendpopup(){
    const popup = document.createElement('div');
    popup.classList.add('popup');
    popup.innerHTML = `<div class="cont" style="height:max-content">
        <div class="head">
            <h1>ส่งปริมาณอาหาร</h1>
        </div>
        <div style="display:flex; justify-content:space-between; gap:10px;padding:10px;">
            <input type="text" class="input">
            <div>
                <div>กก.</div>
            </div>
        </div>
        <button class="yesbt" style="width:90%;margin:0 5%;">
            บันทึก
        </button>
    </div>`;
    document.querySelector('body').append(popup);
    popup.querySelector('.yesbt').addEventListener('click',async e=>{
        const v = popup.querySelector('input').value;
        if(v===''||isNaN(Number(v))){alert('กรุณากรอกปริมาณอาหารเป็นตัวเลข');return;}
        document.querySelector(".loading").style.display="flex";
        await sendfood(sumpdata['id'],v);
        document.querySelector(".loading").style.display="none";
        alert('ส่งปริมาณอาหารให้ผู้ดูแลบ่อแล้ว');
        popup.remove();

    })
    popup.addEventListener('click',e=>{if(e.target.classList[0]=='popup'){popup.remove();}});
}
main();

document.querySelector('.send').addEventListener('click',e=>{
    createsendpopup();
    
});