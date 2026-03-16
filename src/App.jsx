import React, { useState, useEffect } from 'react';
import './App.css';

// Актуальный URL твоего MockAPI
const API_URL = "https://69b833a0ffbcd028609780db.mockapi.io";

const services = [
  { id: 1, name: 'Мужская стрижка', price: 800, time: '45 мин', icon: '✂️' },
  { id: 2, name: 'Стрижка + борода', price: 1200, time: '60 мин', icon: '🧔' },
  { id: 3, name: 'Оформление бороды', price: 600, time: '30 мин', icon: '🪒' },
  { id: 4, name: 'Королевское бритье', price: 1000, time: '45 мин', icon: '👑' },
];

const masters = [
  { id: 1, name: 'Алексей Громов', rank: 'Барбер высшей категории', icon: '💈' },
  { id: 2, name: 'Дмитрий Волков', rank: 'Мастер классики', icon: '✂️' },
  { id: 3, name: 'Игорь Смирнов', rank: 'Топ-барбер', icon: '🔨' },
];

const timeSlots = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];

function App() {
  const [step, setStep] = useState(0); 
  const [currentUser, setCurrentUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
  const [myBookings, setMyBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [regForm, setRegForm] = useState({ name: '', phone: '', password: '' });
  const [loginForm, setLoginForm] = useState({ phone: '', password: '' });
  const [booking, setBooking] = useState({ service: null, master: null, date: '', time: '' });

  // Вход
  const handleLogin = async () => {
    if (!loginForm.phone || !loginForm.password) return alert("Заполните поля");
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/users`);
      const users = await res.json();
      const user = users.find(u => String(u.phone) === String(loginForm.phone) && String(u.password) === String(loginForm.password));
      if (user) {
        setCurrentUser(user);
        localStorage.setItem('user', JSON.stringify(user));
        setStep(0);
      } else alert("Неверные данные");
    } catch (e) { alert("Ошибка сервера"); }
    setLoading(false);
  };

  // Регистрация
  const handleRegister = async () => {
    if (!regForm.name || !regForm.phone) return alert("Заполните все поля");
    try {
      const res = await fetch(`${API_URL}/users`, {
        method: 'POST',
        headers: {'content-type':'application/json'},
        body: JSON.stringify(regForm)
      });
      const user = await res.json();
      setCurrentUser(user);
      localStorage.setItem('user', JSON.stringify(user));
      setStep(0);
    } catch (e) { alert("Ошибка регистрации"); }
  };

  // Мои записи
  const fetchMyBookings = async () => {
    if (!currentUser) return setStep(7);
    setStep(6);
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/appointments`);
      const data = await res.json();
      const filtered = data.filter(item => String(item.userId) === String(currentUser.id));
      setMyBookings(filtered);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  // Подтверждение записи
  const confirmBooking = async () => {
    if(!booking.date || !booking.time) return alert("Выберите дату и время");
    const newEntry = {
      userId: currentUser?.id || "guest",
      serviceName: booking.service.name,
      masterName: booking.master.name,
      price: booking.service.price,
      date: booking.date,
      time: booking.time,
      status: "Ожидает"
    };
    try {
      await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {'content-type':'application/json'},
        body: JSON.stringify(newEntry)
      });
      setStep(5);
    } catch (e) { alert("Ошибка сохранения"); }
  };

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="logo" onClick={() => setStep(0)}><span>Barber</span>Shop</div>
        <div className="nav-links">
          <span onClick={() => setStep(0)}>Главная</span>
          <span onClick={() => setStep(1)}>Записаться</span>
          <span onClick={fetchMyBookings}>Мои записи</span>
        </div>
        <div className="auth-section">
          {currentUser ? (
            <div className="user-info">
              <span className="user-name">{currentUser.name}</span>
              <button className="btn-out" onClick={() => {setCurrentUser(null); localStorage.clear(); setStep(0);}}>Выйти</button>
            </div>
          ) : (
            <button className="btn-gold" onClick={() => setStep(7)}>Вход</button>
          )}
        </div>
      </nav>

      <main className="main-content">
        {step === 0 && (
          <div className="hero">
            <div className="badge">Premium Quality</div>
            <h1>Твой стиль — <br/> <span>наша работа</span></h1>
            <p>Запишитесь к лучшим мастерам города в один клик.</p>
            <button className="btn-gold-lg" onClick={() => setStep(1)}>Забронировать визит</button>
          </div>
        )}

        {(step === 7 || step === 8) && (
          <div className="auth-box glass-card">
            <h2>{step === 7 ? "Вход" : "Регистрация"}</h2>
            {step === 8 && <input type="text" placeholder="Имя" className="glass-input" onChange={e => setRegForm({...regForm, name: e.target.value})} />}
            <input type="text" placeholder="Телефон" className="glass-input" onChange={e => step === 7 ? setLoginForm({...loginForm, phone: e.target.value}) : setRegForm({...regForm, phone: e.target.value})} />
            <input type="password" placeholder="Пароль" className="glass-input" onChange={e => step === 7 ? setLoginForm({...loginForm, password: e.target.value}) : setRegForm({...regForm, password: e.target.value})} />
            <button className="btn-gold-full" onClick={step === 7 ? handleLogin : handleRegister}>
              {loading ? "Загрузка..." : (step === 7 ? "Войти" : "Создать аккаунт")}
            </button>
            <p className="toggle-auth" onClick={() => setStep(step === 7 ? 8 : 7)}>
              {step === 7 ? "Нет аккаунта? Регистрация" : "Уже есть аккаунт? Войти"}
            </p>
          </div>
        )}

        {step >= 1 && step <= 4 && (
          <div className="booking-box glass-card">
            <div className="step-bar">Шаг {step} из 4</div>
            
            {step === 1 && (
              <div className="grid">
                {services.map(s => (
                  <div key={s.id} className={`item-card ${booking.service?.id === s.id ? 'active' : ''}`} onClick={() => setBooking({...booking, service: s})}>
                    <div className="icon">{s.icon}</div>
                    <h3>{s.name}</h3>
                    <span>{s.price}₽</span>
                  </div>
                ))}
              </div>
            )}

            {step === 2 && (
              <div className="grid">
                {masters.map(m => (
                  <div key={m.id} className={`item-card ${booking.master?.id === m.id ? 'active' : ''}`} onClick={() => setBooking({...booking, master: m})}>
                    <div className="icon">{m.icon}</div>
                    <h3>{m.name}</h3>
                    <span>{m.rank}</span>
                  </div>
                ))}
              </div>
            )}

            {step === 3 && (
              <div className="date-time-select">
                <label className="label">Выберите дату</label>
                <input type="date" className="glass-input" onChange={e => setBooking({...booking, date: e.target.value})} />
                
                <label className="label" style={{marginTop:'20px', display:'block'}}>Доступное время</label>
                <div className="time-grid">
                  {timeSlots.map(t => (
                    <div key={t} className={`time-chip ${booking.time === t ? 'active' : ''}`} onClick={() => setBooking({...booking, time: t})}>
                      {t}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="summary">
                <p><span>Услуга:</span> {booking.service?.name}</p>
                <p><span>Мастер:</span> {booking.master?.name}</p>
                <p><span>Дата:</span> {booking.date} в {booking.time}</p>
                <div className="total">К оплате: {booking.service?.price}₽</div>
              </div>
            )}

            <div className="actions">
              <button className="btn-text" onClick={() => setStep(step - 1)}>Назад</button>
              <button className="btn-gold" onClick={step === 4 ? confirmBooking : () => setStep(step + 1)}>
                {step === 4 ? "Подтвердить" : "Далее"}
              </button>
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="records-box glass-card">
            <h2>Ваши визиты</h2>
            <div className="records-list">
              {loading ? <p>Загрузка...</p> : myBookings.map(b => (
                <div key={b.id} className="record">
                  <div className="record-head"><span>{b.status}</span> <b>{b.price}₽</b></div>
                  <h4>{b.serviceName}</h4>
                  <small>{b.masterName} | {b.date} - {b.time}</small>
                </div>
              ))}
              {myBookings.length === 0 && !loading && <p>Записей не найдено</p>}
            </div>
            <button className="btn-gold-full" onClick={() => setStep(0)}>Закрыть</button>
          </div>
        )}

        {step === 5 && (
          <div className="success glass-card">
            <div className="check-icon">✓</div>
            <h2>Успешно!</h2>
            <p>Вы записаны. Ждем вас!</p>
            <button className="btn-gold-full" onClick={() => setStep(0)}>На главную</button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;