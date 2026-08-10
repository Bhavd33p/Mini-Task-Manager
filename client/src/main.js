import { createAuthStore } from './authStore.js';
import { renderApp } from './view.js';

const authStore = createAuthStore();

function render() {
  const root = document.getElementById('root');
  if (root) {
    root.innerHTML = renderApp(authStore.getSession());
  }
}

document.addEventListener('submit', (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || form.dataset.testid !== 'login-form') {
    return;
  }
  event.preventDefault();
  const data = new FormData(form);
  const email = String(data.get('email') ?? '');
  const password = String(data.get('password') ?? '');
  authStore.login(email, password).then(render);
});

render();
