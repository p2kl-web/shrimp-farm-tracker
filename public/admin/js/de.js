import { adddoc, updatedoc, fetchallhead } from "../../database/api.js";

let nowhead = 0;
let heads = [];
let enheads = [];
let all = [];

const isPerson = col => col == 'user' || col == 'admin';
const labelKey = col => col == 'food' ? 'food' : (isPerson(col) ? 'username' : 'name');

function createall(){
    const col = enheads[nowhead];
    all[nowhead].forEach(ele=>{
        const banner = document.createElement('div');
        banner.classList.add('banner');
        banner.innerHTML = `<div class="save"><svg viewBox="0 0 1024 1024" class="icon" version="1.1" xmlns="http://www.w3.org/2000/svg" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><path d="M960 252.736L771.008 64H86.4a22.528 22.528 0 0 0-22.4 22.4v851.2c0 12.352 10.112 22.4 22.4 22.4h851.2c12.288 0 22.4-10.048 22.4-22.4v-215.36a22.4 22.4 0 0 0-44.864 0V596.032h0.256c0 0.512-0.256 0.896-0.256 1.344a22.4 22.4 0 1 0 44.864 0c0-0.512-0.256-0.896-0.256-1.344H960v-96h-0.32c0.064-0.576 0.32-1.088 0.32-1.6a22.4 22.4 0 0 0-44.864 0c0 0.576 0.256 1.024 0.32 1.6H915.2V414.976h0.064l-0.064 0.384a22.4 22.4 0 0 0 44.8 0.064l-0.064-0.384H960V252.736z" fill=""></path><path d="M108.8 915.2V108.8h643.648L915.2 271.296V915.2z" fill="#b0bee8"></path><path d="M241.984 64v203.584c0 12.288 10.112 22.4 22.4 22.4h483.2c12.288 0 22.4-10.112 22.4-22.4V64h-528z" fill=""></path><path d="M286.784 108.8h438.4v136.384h-438.4z" fill="#B3B2B1"></path><path d="M769.984 960V548.352a22.592 22.592 0 0 0-22.464-22.4H264.32a22.528 22.528 0 0 0-22.4 22.4V960h528.064z" fill=""></path><path d="M286.784 570.816h438.4V915.2h-438.4z" fill="#B3B2B1"></path><path d="M548.032 136h145.984v81.984H548.032z" fill="#949494"></path><path d="M670.976 653.248c0 12.288-10.048 22.4-22.4 22.4h-275.2c-12.288 0-22.4-10.048-22.4-22.4s10.112-22.4 22.4-22.4h275.2c12.352 0 22.4 10.112 22.4 22.4zM670.976 744.64c0 12.288-10.048 22.4-22.4 22.4h-275.2c-12.288 0-22.4-10.048-22.4-22.4s10.112-22.4 22.4-22.4h275.2a22.4 22.4 0 0 1 22.4 22.4zM670.976 836.032c0 12.288-10.048 22.4-22.4 22.4h-275.2c-12.288 0-22.4-10.048-22.4-22.4s10.112-22.4 22.4-22.4h275.2a22.4 22.4 0 0 1 22.4 22.4z" fill=""></path><path d="M168.576 858.368a16 16 0 0 1-32 0V169.024a16 16 0 0 1 32 0v689.344z" fill="#FFFFFF"></path></g></svg></div>
        <div class="input">
            <input type="text" placeholder="กรอก ...">
        </div>`;
        const input = banner.querySelector('input');
        input.value = ele[labelKey(col)] ?? '';
        if(isPerson(col)){
            input.title = `${ele['title']||''} ${ele['name']||''} ${ele['surname']||''}`.trim();
            const pw = document.createElement('button');
            pw.textContent = 'เปลี่ยนรหัสผ่าน';
            pw.style.cssText = 'margin-left:8px;white-space:nowrap;';
            pw.addEventListener('click', async ()=>{
                const password = prompt(`รหัสผ่านใหม่ของ ${ele['username']}`);
                if(!password) return;
                await updatedoc(col, ele['id'], { password });
                alert('เปลี่ยนรหัสผ่านแล้ว');
            });
            banner.querySelector('.input').append(pw);
        }
        // save (rename)
        banner.querySelector('.save').style.cursor = 'pointer';
        banner.querySelector('.save').title = 'บันทึก';
        banner.querySelector('.save').addEventListener('click', async ()=>{
            const value = input.value.trim();
            if(value == '' || value == ele[labelKey(col)]) return;
            await updatedoc(col, ele['id'], { [labelKey(col)]: value });
            ele[labelKey(col)] = value;
            alert('บันทึกแล้ว');
        });
        input.addEventListener('keydown', e=>{ if(e.key == 'Enter') banner.querySelector('.save').click(); });
        document.querySelector('body').append(banner);
    });
}

function delall(){
    [...document.querySelectorAll('.banner')].forEach(ele=>{ele.remove()});
}

function show(){
    document.querySelector('.header h1').textContent = heads[nowhead];
    delall();
    createall();
}

async function load(){
    const data = await fetchallhead();
    heads = data['name'];
    enheads = data['col'];
    all = data['g'];
    show();
}

// arrows to switch between farm / breeding farm / species / food / caretakers / admins
function arrow(dir){
    const header = document.querySelector('.header');
    let btn = header.querySelector('.'+dir);
    if(!btn){
        btn = document.createElement('button');
        btn.className = dir;
        btn.textContent = dir == 'left' ? '◀' : '▶';
        if(dir == 'left') header.prepend(btn); else header.append(btn);
    }
    const pat = btn.querySelector('path');
    if(pat){
        btn.addEventListener('mouseover',()=>pat.setAttribute('stroke','#000'));
        btn.addEventListener('mouseout',()=>pat.setAttribute('stroke','#bdbdbd'));
    }
    btn.addEventListener('click', ()=>{
        if(!heads.length) return;
        nowhead = dir == 'left' ? (nowhead - 1 + heads.length) % heads.length : (nowhead + 1) % heads.length;
        show();
    });
}
arrow('left');
arrow('right');
load();

function readFile(file){
    return new Promise((resolve, reject)=>{
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

document.querySelector('.adds').addEventListener('click',()=>{
    const col = enheads[nowhead];
    const popup = document.createElement('div');
    const field = (label, cls, type='text') => `
                <div class="inpbox">
                    <div style="text-align: center;display: flex;align-items: center;"><h3>${label}</h3></div>
                    <input type="${type}" class="${cls}" style="width: 100%;">
                </div>`;
    popup.innerHTML = `<div class="cont">
                <div class="head" style="margin: 0 auto;">
                    <h1 style="text-align: center;">เพิ่ม ${heads[nowhead]}</h1>
                </div>
                ${isPerson(col)
                    ? field('ชื่อผู้ใช้','username') + field('รหัสผ่าน','password','password') + field('คำนำหน้า','title') +
                      field('ชื่อ','name') + field('นามสกุล','surname') + field('รูปภาพ','img','file')
                    : field('ชื่อ '+heads[nowhead], labelKey(col))}
                <button class="submit">บันทึก</button>
            </div>`;
    popup.classList.add('popup');
    popup.addEventListener('click',e=>{if(e.target==popup){popup.remove()}});
    popup.querySelector('.submit').addEventListener('click',async ()=>{
        const data = {};
        for(const inp of popup.querySelectorAll('input')){
            if(inp.type == 'file'){
                const file = inp.files[0];
                data[inp.className] = file && file.size > 0 ? await readFile(file) : '-';
            }else{
                data[inp.className] = inp.value.trim();
            }
        }
        if(isPerson(col) ? (!data.username || !data.password) : !data[labelKey(col)]){
            alert(isPerson(col) ? 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน' : 'กรุณากรอกชื่อ');
            return;
        }
        await adddoc(col, data);
        popup.remove();
        await load();
    });
    document.querySelector('body').append(popup);
});
