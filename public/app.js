const form = document.getElementById('requestForm');
const formMessage = document.getElementById('formMessage');
const requestsBody = document.getElementById('requestsBody');
const refreshBtn = document.getElementById('refreshBtn');

async function loadRequests() {
  requestsBody.innerHTML = '<tr><td colspan="4" class="empty">Loading requests...</td></tr>';
  try {
    const response = await fetch('/api/requests');
    if (!response.ok) throw new Error('Could not load requests.');
    const requests = await response.json();
    updateStats(requests);

    if (requests.length === 0) {
      requestsBody.innerHTML = '<tr><td colspan="4" class="empty">No requests yet. Submit the first one!</td></tr>';
      return;
    }

    requestsBody.innerHTML = requests.map(request => {
      const safeName = escapeHtml(request.full_name);
      const safeEmail = escapeHtml(request.email);
      const safeCategory = escapeHtml(request.category);
      const statusClass = request.status.replaceAll(' ', '-');
      return `
        <tr>
          <td><div class="person">${safeName}</div><div class="email-small">${safeEmail}</div></td>
          <td>${safeCategory}</td>
          <td><span class="status status-${statusClass}">${escapeHtml(request.status)}</span></td>
          <td><div class="actions">
            <select aria-label="Update status for request ${request.id}" onchange="updateStatus(${request.id}, this.value)">
              ${['Pending','In Progress','Completed'].map(s => `<option ${s === request.status ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
            <button class="delete-btn" onclick="deleteRequest(${request.id})" aria-label="Delete request ${request.id}">Delete</button>
          </div></td>
        </tr>`;
    }).join('');
  } catch (error) {
    requestsBody.innerHTML = '<tr><td colspan="4" class="empty">Unable to load requests. Please refresh.</td></tr>';
  }
}

function updateStats(requests) {
  document.getElementById('totalCount').textContent = requests.length;
  document.getElementById('pendingCount').textContent = requests.filter(r => r.status === 'Pending').length;
  document.getElementById('progressCount').textContent = requests.filter(r => r.status === 'In Progress').length;
  document.getElementById('completedCount').textContent = requests.filter(r => r.status === 'Completed').length;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  formMessage.textContent = '';
  formMessage.className = 'message';
  const data = Object.fromEntries(new FormData(form).entries());

  try {
    const response = await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not submit request.');
    form.reset();
    formMessage.textContent = 'Request submitted successfully!';
    await loadRequests();
  } catch (error) {
    formMessage.textContent = error.message;
    formMessage.classList.add('error');
  }
});

async function updateStatus(id, status) {
  try {
    const response = await fetch(`/api/requests/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Update failed.');
    await loadRequests();
  } catch (error) {
    alert(error.message);
    await loadRequests();
  }
}

async function deleteRequest(id) {
  if (!confirm('Are you sure you want to delete this request?')) return;
  try {
    const response = await fetch(`/api/requests/${id}`, { method: 'DELETE' });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Delete failed.');
    await loadRequests();
  } catch (error) {
    alert(error.message);
  }
}

refreshBtn.addEventListener('click', loadRequests);
loadRequests();
