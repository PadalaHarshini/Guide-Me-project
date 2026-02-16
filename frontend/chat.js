const socket = io("http://localhost:5000");

const messages = document.getElementById("messages");
const input = document.getElementById("msg");

function send(){
  const text = input.value.trim();
  if(text === "") return;

  const div = document.createElement("div");
  div.className = "msg sent";
  div.innerText = text;
  messages.appendChild(div);

  socket.emit("chatMessage", text);

  input.value = "";
  messages.scrollTop = messages.scrollHeight;
}

socket.on("chatMessage", msg=>{
  const div = document.createElement("div");
  div.className = "msg received";
  div.innerText = msg;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
});
