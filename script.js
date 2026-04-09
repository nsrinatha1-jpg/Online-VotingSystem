// ----------------------
// LOGIN
// ----------------------
function login(){

let username = document.getElementById("username").value;
let mobile = document.getElementById("mobile").value;
let password = document.getElementById("password").value;
let role = document.getElementById("role").value;

// empty check
if(username=="" || mobile=="" || password==""){
alert("Enter all details");
return;
}

// get users
let users = JSON.parse(localStorage.getItem("users")) || [];

// 🔴 CHECK USERNAME + MOBILE
let user = users.find(u => 
u.name === username && u.mobile === mobile
);

if(!user){
alert("Invalid username or mobile");
return;
}

// check password
if(user.password !== password){
alert("Invalid password");
return;
}

// check role
if(user.role !== role){
alert("Invalid role selected");
return;
}

// success login
if(role === "admin"){
window.location = "admin.html";
}else{
window.location = "voter.html";
}

}

// ----------------------
// REGISTER USER
// ----------------------
function registerUser(){

let name = document.getElementById("name").value;
let mobile = document.getElementById("mobile").value;
let password = document.getElementById("password").value;
let confirm = document.getElementById("confirm").value;
let role = document.getElementById("role").value;

if(name=="" || mobile=="" || password=="" || confirm=="" || role==""){
alert("Enter all details");
return;
}

if(password !== confirm){
alert("Password not match");
return;
}

if(mobile.length != 10 || isNaN(mobile)){
alert("Enter valid mobile number");
return;
}

let users = JSON.parse(localStorage.getItem("users")) || [];

users.push({name, mobile, password, role});

localStorage.setItem("users",JSON.stringify(users));

alert("Registration Successful");

window.location="index.html";
}


// ----------------------
// ADD CANDIDATE
// ----------------------
function addCandidate(){

let name=document.getElementById("name").value;
let age=document.getElementById("age").value;
let address=document.getElementById("aadress").value;
let qualification=document.getElementById("qualification").value;
let symbol=document.getElementById("symbol").value;
let photoFile=document.getElementById("photo").files[0];

if(name=="" || age=="" || address=="" || qualification=="" || symbol==""){
alert("Enter candidate details");
return;
}

let reader=new FileReader();

reader.onload=function(){

let candidates=JSON.parse(localStorage.getItem("candidates")) || [];

candidates.push({
name, age, address, qualification, symbol,
photo:reader.result,
votes:0,
approved:false
});

localStorage.setItem("candidates",JSON.stringify(candidates));

alert("Candidate Registered");

window.location="candidate-approval.html";

};

if(photoFile){
reader.readAsDataURL(photoFile);
}else{
reader.onload();
}
}


// ----------------------
// APPROVE
// ----------------------
function approve(index){

let candidates = JSON.parse(localStorage.getItem("candidates")) || [];

candidates[index].approved = true;

localStorage.setItem("candidates", JSON.stringify(candidates));

// popup
let ok = confirm("Candidate Approved Successfully");

if(ok){
window.location = "admin.html";
}

}

// ----------------------
// REJECT
// ----------------------
function reject(index){

let candidates = JSON.parse(localStorage.getItem("candidates")) || [];
let rejected = JSON.parse(localStorage.getItem("rejectedCandidates")) || [];

// move to rejected list
rejected.push(candidates[index]);

// remove from main list
candidates.splice(index,1);

localStorage.setItem("candidates", JSON.stringify(candidates));
localStorage.setItem("rejectedCandidates", JSON.stringify(rejected));

// popup
let ok = confirm("Candidate Rejected Successfully");

if(ok){
window.location = "admin.html";
}

}

// ----------------------
// VIEW PAGES
// ----------------------
function viewApproved(){
window.location="approved-candidates.html";
}

function viewRejected(){
window.location="rejected-candidates.html";
}


// ----------------------
// START / STOP VOTING
// ----------------------
function startVoting(){
localStorage.setItem("electionStopped","false");
window.location="voter.html";
}



// ----------------------
// ADD VOTER (ENTER VOTE PAGE)
// ----------------------
function addVote(){

let stopped = localStorage.getItem("electionStopped");

if(stopped=="true"){
alert("Election stopped");
return;
}

window.location="voter.html";
}


// ----------------------
// LOGIN VOTER (VERY IMPORTANT)
// ----------------------


function voterLogin(){

let voterid = document.getElementById("voterid").value.trim();

// 🔴 EMPTY CHECK
if(voterid === ""){
alert("Please enter Aadhaar or Voter ID");
return;
}

// 🔴 PATTERNS
let aadhaarPattern = /^\d{12}$/;              // exactly 12 digits
let voterPattern = /^[A-Z]{3}\d{6}$/;         // ABC123456 (CAPITAL only)

// 🔴 VALIDATION
if(!aadhaarPattern.test(voterid) && !voterPattern.test(voterid)){
alert("Enter valid Aadhaar (12 digits) OR Voter ID (3 - CAPITAL letters + 6 digits only)");
return;
}

// 🔴 CHECK ALREADY VOTED
let votedList = JSON.parse(localStorage.getItem("votedList")) || [];

if(votedList.includes(voterid)){
alert("You already voted");
return;
}

// ✅ SAVE CURRENT VOTER
localStorage.setItem("currentVoter", voterid);

// ✅ GO TO VOTING PAGE
window.location = "vote.html";

}

// ----------------------
// VOTE FUNCTION (FINAL)
// ----------------------
function vote(index){

let voter = localStorage.getItem("currentVoter");

if(!voter){
alert("Login first");
window.location="voter.html";
return;
}

let votedList = JSON.parse(localStorage.getItem("votedList")) || [];

// already voted
if(votedList.includes(voter)){
alert("You already voted");
return;
}


// 🔵 CONFIRM POPUP
let confirmVote = confirm("Confirm to vote?");
if(!confirmVote) return;


// vote process
let candidates = JSON.parse(localStorage.getItem("candidates")) || [];

candidates[index].votes++;

localStorage.setItem("candidates", JSON.stringify(candidates));

// mark voted
votedList.push(voter);
localStorage.setItem("votedList", JSON.stringify(votedList));


// ✅ success
alert("✔ Your vote is done");

// disable buttons
let buttons = document.querySelectorAll("button");
buttons.forEach(btn=>{
if(btn.innerText==="Vote"){
btn.disabled = true;
}
});

// redirect
setTimeout(()=>{
window.location="voter.html";
},1000);
}




// ----------------------
// RESULT PAGE
// ----------------------
function openResultPage(){
window.location="download-result.html";
}


function downloadResult(){

let candidates = JSON.parse(localStorage.getItem("candidates")) || [];

if(candidates.length === 0){
alert("No data available");
return;
}

// ✅ FIX: support multiple winners
let maxVotes = Math.max(...candidates.map(c => c.votes));
let winners = candidates.filter(c => c.votes === maxVotes);

// build rows
let rows = "";

candidates.forEach((c) => {

let isWinner = c.votes === maxVotes;

rows += `
<tr ${isWinner ? 'style="background:#d4edda;font-weight:bold;"' : ''}>

<td><img src="${c.photo || 'https://via.placeholder.com/50'}" width="50"></td>
<td>${c.name}</td>
<td>${c.age}</td>
<td>${c.qualification}</td>
<td>${c.symbol}</td>
<td>${c.votes}</td>
<td>
${isWinner ? (winners.length > 1 ? '🤝 Joint Winner' : '🏆 Winner') : ''}
</td>

</tr>
`;

});

// optional message
let resultNote = "";

if(winners.length > 1){
resultNote = `<h3 style="text-align:center;color:red;">Tie between candidates</h3>`;
}else{
resultNote = `<h3 style="text-align:center;color:green;">Winner: ${winners[0].name}</h3>`;
}

// final HTML
let html = `
<html>
<head>
<title>Election Result</title>

<style>
body{
font-family:Arial;
padding:20px;
}

h2{
text-align:center;
margin-bottom:10px;
}

table{
width:100%;
border-collapse:collapse;
}

th, td{
border:1px solid black;
padding:10px;
text-align:center;
}

th{
background:#2e7d32;
color:white;
}
</style>

</head>

<body>

<h2>Election Result</h2>

${resultNote}

<table>

<tr>
<th>Photo</th>
<th>Name</th>
<th>Age</th>
<th>Qualification</th>
<th>Symbol</th>
<th>Votes</th>
<th>Status</th>
</tr>

${rows}

</table>

</body>
</html>
`;

// open print window
let win = window.open('', '', 'width=900,height=700');

win.document.write(html);
win.document.close();

setTimeout(()=>{
win.print();
},500);

}

function resetElection(){

localStorage.removeItem("candidates");
localStorage.removeItem("votedList");
localStorage.removeItem("currentVoter");
localStorage.removeItem("rejectedCandidates");
localStorage.removeItem("electionStopped");

alert("Election reset successfully");

window.location = "admin.html";

}

function resetElectionConfirm(){

let confirmReset = confirm("Are you sure you want to reset the election?\nAll data will be deleted!");

if(confirmReset){
resetElection();
}

}