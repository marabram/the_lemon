const btn = document.getElementById('btn');
const message = document.getElementById('message');

if (btn && message) {
  btn.addEventListener('click', () => {
    message.textContent = 'Nice. Your local JavaScript is working.';
  });
}
