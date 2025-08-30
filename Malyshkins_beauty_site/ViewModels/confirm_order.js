document.getElementById('sendConfirmationCode').addEventListener('click', async function() {
    const email = document.getElementById('email').value;
    
    try {
        const response = await fetch('/send-confirmation-code', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email })
        });

        if (response.ok) {
            alert('Код подтверждения отправлен');
            document.getElementById('confirmationSection').style.display = 'flex';
        } else {
            alert('Ошибка отправки кода подтверждения');
        }
    } catch (error) {
        console.error('Ошибка отправки кода подтверждения:', error);
        document.getElementById('message').textContent = 'Ошибка сервера';
    }
});
document.getElementById('verifyCode').addEventListener('click', async function() {
    const enteredCode = document.getElementById('confirmationCode').value;

    try {
        const response = await fetch('/verify-confirmation-code', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ code: enteredCode })
        });

        if (response.ok) {
            const orderId = localStorage.getItem('orderId');
            const response2 = await fetch('/api/updatestatusorder', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ _id: orderId })
            });
            const email = document.getElementById('email').value;
            const response3 = await fetch('/send-recording-details', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, _id: orderId })
            });
            alert("Запись успешно подтверждена");
            window.location.href = "index.html";
        } else {
            const errorMessage = await response.json();
            document.getElementById('message').textContent = errorMessage.error || 'Неверный код подтверждения';
        }
    } catch (error) {
        console.error('Ошибка проверки кода подтверждения:', error);
        document.getElementById('message').textContent = 'Ошибка сервера';
    }
});
function toggleProfilePopup() {
    var popup = document.getElementById("profilePopup");
    popup.style.display = "block";
    let user = JSON.parse(localStorage.getItem('user'));
    if(user !=null){
        document.getElementById("name").innerText = `${user.Surname} ${user.Name}`;
    }
    else{
        let btnGetRole = document.getElementById('btnGetRole');
        let btnHistoryOrder = document.getElementById('btnHistoryOrder');
        let inline = document.getElementsByClassName('inline')[0];
        popup.removeChild(btnGetRole);
        popup.removeChild(btnHistoryOrder);
        popup.removeChild(inline);
    }
}
function logout() {
    document.getElementById("name").innerText = "";
    localStorage.removeItem('user');
    window.location.href = "index.html";
}

function closeModal(){
    var popup = document.getElementById("profilePopup");
    popup.style.display = "none";
}

async function getRole(){
    var popup = document.getElementById("profilePopup");
    let user = JSON.parse(localStorage.getItem('user'));
    let User = user._id;
    let Status = user.Status;
    if(user !=null){
        document.getElementById("name").innerText = `${user.Surname} ${user.Name}`;
        if (popup.style.display === "block") {
            popup.style.display = "none";
        } else {
            popup.style.display = "block";
        }
        const response = await fetch('/api/addgetrole', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({User,Status})
        });
        
    }
}
async function historyOrder(){
    window.location.href = "client_panel.html";
}