/* ===============================
TICTHS Attendance QR Scanner
by TOM
================================ */

let attendance = []
let scanned = new Set()

/* ===============================
NAVIGATION
================================ */

function openStudents(){
window.location.href = "students.html"
}

function goScanner(){
window.location.href = "index.html"
}


/* ===============================
ADD RECORD
================================ */

function addRecord(){

let role = document.getElementById("role").value
let id = document.getElementById("id").value
let name = document.getElementById("name").value
let file = document.getElementById("picture").files[0]

if(!id || !name){
alert("Please enter ID and Name")
return
}

let reader = new FileReader()

reader.onload = function(){

let imageData = reader.result

saveRecord(role,id,name,imageData)

}

if(file){
reader.readAsDataURL(file)
}else{
saveRecord(role,id,name,"")
}

}


function saveRecord(role,id,name,picture){

let records = JSON.parse(localStorage.getItem("records")) || []

records.push({
role: role,
id: id,
name: name,
picture: picture
})

localStorage.setItem("records", JSON.stringify(records))

alert("Record Saved")

clearForm()

loadDatabase()

}


function clearForm(){

let id = document.getElementById("id")
let name = document.getElementById("name")
let picture = document.getElementById("picture")

if(id) id.value = ""
if(name) name.value = ""
if(picture) picture.value = ""

}


/* ===============================
LOAD DATABASE
================================ */

function loadDatabase(){

let table = document.getElementById("studentTable")

if(!table) return

let records = JSON.parse(localStorage.getItem("records")) || []

table.innerHTML = ""

records.forEach((r,index)=>{

let row = table.insertRow()

row.insertCell(0).innerHTML = r.role
row.insertCell(1).innerHTML = r.id
row.insertCell(2).innerHTML = r.name

row.insertCell(3).innerHTML =
r.picture ? `<img src="${r.picture}" width="50">` : ""

let qrCell = row.insertCell(4)

let qrDiv = document.createElement("div")

qrCell.appendChild(qrDiv)

new QRCode(qrDiv,{
text: r.id,
width: 70,
height: 70
})

let actionCell = row.insertCell(5)

actionCell.innerHTML =
`<button onclick="editRecord(${index})">Edit</button>
<button onclick="deleteRecord(${index})">Delete</button>`

})

}


/* ===============================
DELETE RECORD
================================ */

function deleteRecord(index){

let records = JSON.parse(localStorage.getItem("records")) || []

if(confirm("Delete this record?")){

records.splice(index,1)

localStorage.setItem("records", JSON.stringify(records))

loadDatabase()

}

}


/* ===============================
EDIT RECORD
================================ */

function editRecord(index){

let records = JSON.parse(localStorage.getItem("records")) || []

let record = records[index]

document.getElementById("role").value = record.role
document.getElementById("id").value = record.id
document.getElementById("name").value = record.name

deleteRecord(index)

}


/* ===============================
QR SCANNER RESULT
================================ */

function onScanSuccess(decodedText){

if(scanned.has(decodedText)) return

scanned.add(decodedText)

setTimeout(()=>{
scanned.delete(decodedText)
},4000)

let records = JSON.parse(localStorage.getItem("records")) || []

let person = records.find(r => r.id === decodedText)

if(!person){
alert("ID not registered")
return
}

let status = document.getElementById("status").value

let now = new Date()

let date = now.toLocaleDateString()
let time = now.toLocaleTimeString()

attendance.push({
role: person.role,
id: person.id,
name: person.name,
status: status,
date: date,
time: time
})

addRow(person.role,person.id,person.name,status,date,time)

}


/* ===============================
ADD ATTENDANCE ROW
================================ */

function addRow(role,id,name,status,date,time){

let table = document.getElementById("attendanceTable")

if(!table) return

let row = table.insertRow()

row.insertCell(0).innerHTML = attendance.length
row.insertCell(1).innerHTML = role
row.insertCell(2).innerHTML = id
row.insertCell(3).innerHTML = name
row.insertCell(4).innerHTML = status
row.insertCell(5).innerHTML = date
row.insertCell(6).innerHTML = time

}


/* ===============================
DOWNLOAD CSV
================================ */

function downloadCSV(){

let csv = "Role,ID,Name,Status,Date,Time\n"

attendance.forEach(a=>{
csv += `${a.role},${a.id},${a.name},${a.status},${a.date},${a.time}\n`
})

let blob = new Blob([csv],{type:"text/csv"})

let link = document.createElement("a")

link.href = URL.createObjectURL(blob)

link.download = "attendance.csv"

link.click()

}


/* ===============================
START SCANNER
================================ */

function startScanner(){

let reader = document.getElementById("reader")

if(!reader) return

const scanner = new Html5QrcodeScanner(
"reader",
{fps:10,qrbox:250},
false
)

scanner.render(onScanSuccess)

}


/* ===============================
SYSTEM START
================================ */

window.onload = function(){

startScanner()
loadDatabase()

}