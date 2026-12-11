import {me,fetchallinsump, upfood, upweek, delweek, imgsrc} from '../database/api.js';
const continner = document.querySelector('body').innerHTML; 
let data;

// session is kept by the server (express-session); no password in localStorage
async function check(){
    document.querySelector(".loading").style.display="flex";
    const user = await me();
    if(!user){
        window.location='login.html';
        return null;
    }
    return user;
}

function createsumppopup(){
    const box = document.createElement('div');
    box.classList.add('popup');
    box.innerHTML=`  
        <div class="cont">
            <h1 class="headerr">วันนี้คุณควรให้อาหาร<!---Today you need to feed--></h1>
            <div style="margin:1rem auto; font-size:16pt;width:max-content;">${data['sump']['message'] || '-'} กก.<!--Kg.--></div>
            </div>
       `;
    document.querySelector('body').append(box);
    
    document.querySelectorAll('.popup').forEach(element=>{
        element.addEventListener('click',e=>{
            if(e.target.classList[0]=='popup'&&e.target.classList[1]!='loading'){
                Cancel(box);
            }
        });
    });
}

function createweepopup(){
    const box = document.createElement('div');
    box.classList.add('popup');
    box.innerHTML=`  
        <div class="cont">
            <h1 class="headerr">แบบบันทึกรายสัปดาห์</h1>
            <div class="form">
                <div class="input num">
                    <div style="justify-self: center;">จำนวน</div>
                    <input type="number" class="inp">
                    <div >ตัว</div>
                </div>
                <div class="input weight">
                    <div style="justify-self: center;">น้ำหนัก</div>
                    <input type="number" class="inp">
                    <div >กก.</div>
                </div>
                <div class="input pH">
                    <div style="justify-self: center;">pH</div>
                    <input type="number" class="inp">
                </div>
            </div>
            <div class="subnobox">
                <button class="nobt">ยกเลิก</button>
                <button class="yesbt">บันทึก</button>
            </div>
       `;
    document.querySelector('body').append(box);
    document.querySelector('.nobt').addEventListener('click',e=>{
        Cancel(box);
        
    })
    document.querySelector('.yesbt').addEventListener('click',e=>{
        addweek();
        
        
    })
    document.querySelector('.popup').addEventListener('click',e=>{
        if(e.target.classList[0]=='popup'){
            Cancel(box);
        }
    });
}
function createfoodpopup(){
    const box = document.createElement('div');
    box.classList.add('popup');
    box.innerHTML = ` 
        <div class="cont">
            <h1 class="headerr">อาหารรายวัน</h1>
            <div class="form">
                <div class="input num">
                    <div style="justify-self: center;">อาหาร</div>
                    <input type="number" class="inp">
                    <div >กก.</div>
                </div>
                
            </div>
            <div class="subnobox">
                <button class="nobt">ยกเลิก</button>
                <button class="yesbt">บันทึก</button>
            </div>
    `;
    document.querySelector('body').append(box);
    document.querySelector('.yesbt').addEventListener('click',e=>{
        addfood();
    });
    document.querySelector('.nobt').addEventListener('click',e=>{
        Cancel(box);
    });
    document.querySelector('.popup').addEventListener('click',e=>{
        if(e.target.classList[0]=='popup'){
            Cancel(box);

        }
    });
}
function Cancel(e){
    e.remove();
}

async function addfood(){
    let allinp = document.querySelector('.popup .inp');
    if(allinp.value===''){alert('กรุณากรอกปริมาณอาหาร');return;}
    document.querySelector(".loading").style.display="flex";
    try{
        await upfood(allinp.value);
    }catch(e){
        document.querySelector(".loading").style.display="none";
        return;
    }
    re();
}

async function addweek(){
    const allinp = [...document.querySelectorAll('.popup .inp')];
    const inpdata ={};
    allinp.forEach(Inp=>{
        let target=Inp;
        while(true){
            if((target.classList[0]=='input')){
                break;
            }else{
                target=target.parentNode;
            }
        }
        inpdata[target.classList[1]]=Inp.value;
    });
    if(!inpdata['num']||!inpdata['weight']){alert('กรุณากรอกจำนวนและน้ำหนัก');return;}
    document.querySelector(".loading").style.display="flex";
    try{
        await upweek(inpdata['num'],inpdata['weight'],inpdata['pH']);
    }catch(e){
        document.querySelector(".loading").style.display="none";
        return;
    }
    re();
}
function re(){
    document.querySelector('body').innerHTML= continner;
    main();
}

async function main(){
    const user = await check();
    if(!user){return;}
    document.querySelector('.namebox .name').textContent=`${user['title']} ${user['name']} ${user['surname']}`;
    document.querySelector('.outer img').src = imgsrc(user['img'], 'admin/img/person-svgrepo-com.png');
    data = await fetchallinsump();
    if(!data['sump']){
        document.querySelector('.namebox .pos').textContent='ยังไม่ได้รับมอบหมายบ่อ กรุณาติดต่อสำนักงาน';
        document.querySelector('.weeklyadd').disabled=true;
        document.querySelector('.foodadd').disabled=true;
        document.querySelector(".loading").style.display="none";
        return;
    }
    document.querySelector('.namebox .pos').innerHTML=`ผู้ดูแลบ่อ ${data['sump']['name']} ฟาร์ม ${data['sump']['farm']['name']} `;
    document.querySelector('.cont .header div').innerHTML=`ข้อมูลทั้งหมด ${data['weeklytable'].length} รายการ`;
    const foodtb = data['food_table'];
    const tb = data['weeklytable'];
    foodtb.forEach(element => {
        const box = document.createElement('tr');
        box.classList.add('data');
        box.innerHTML = `<td>${element['time']}</td><td>${element['food']}</td>`;
        document.querySelector('.food tbody').append(box);
    });
    tb.forEach(element=>{
        const box = document.createElement('tr');
        box.classList.add('data');
        box.innerHTML = `<td>${element['time']}</td>
                        <td>${element['age']}</td>
                        <td>${element['random_num']}</td>
                        <td>${element['random_weight']}</td>
                        <td>${element['sumfood']}</td>
                        <td>${element['size']}</td>
                        <td>${element['pH']}</td>
                        <td class="ebtn">
                            <button class="del" id='${element['id']}'><svg style="width: 100%; height:100%;" viewBox="-0.5 0 19 19" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:sketch="http://www.bohemiancoding.com/sketch/ns" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <title>icon/18/icon-delete</title> <desc>Created with Sketch.</desc> <defs> </defs> <g id="out" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" sketch:type="MSPage"> <path d="M4.91666667,14.8888889 C4.91666667,15.3571429 5.60416667,16 6.0625,16 L12.9375,16 C13.3958333,16 14.0833333,15.3571429 14.0833333,14.8888889 L14.0833333,6 L4.91666667,6 L4.91666667,14.8888889 L4.91666667,14.8888889 L4.91666667,14.8888889 Z M15,3.46500003 L12.5555556,3.46500003 L11.3333333,2 L7.66666667,2 L6.44444444,3.46500003 L4,3.46500003 L4,4.93000007 L15,4.93000007 L15,3.46500003 L15,3.46500003 L15,3.46500003 Z" id="path" fill="#ee1b1b" sketch:type="MSShapeGroup"> </path> </g> </g></svg></button>
                        </td>`;
        document.querySelector('.weekly').prepend(box);
        box.querySelector('.del').addEventListener('click',async e=>{
            const userConfirmed = window.confirm("ต้องการลบรายการนี้ใช่หรือไม่?");
            if (userConfirmed) {
                await delweek(element['id']);
                window.location.reload();


            }

        });
    });
    const box = document.createElement("tr");
    box.classList.add("dheader");
    box.classList.add("data");
    box.innerHTML = `
                        <td>วันที่</td>
                        <td>อายุ (วัน)</td>
                        <td>จำนวน (ตัว)</td>
                        <td>น้ำหนัก (กก.)</td>
                        <td>อาหารสะสม (กก.)</td>
                        <td>ไซส์ (ตัว/กก.)</td>
                        <td>pH</td>
                        <td>ลบ</td>
                    `;
    document.querySelector(".weekly").prepend(box);
    
    document.querySelector('.weeklyadd').addEventListener('click',()=>{
        createweepopup();
    });
    document.querySelector('.foodadd').addEventListener('click',()=>{
        createfoodpopup();
    });
    document.querySelector('.foody').addEventListener('click',()=>{
        createsumppopup();
    });
    createsumppopup();
    document.querySelector(".loading").style.display="none";

}
main();
