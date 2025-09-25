const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors()); // чтобы фронт мог делать fetch

// Подключение к MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/mydb', {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.error(err));


// Схема пользователя
const userSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String
});

const User = mongoose.model('User', userSchema);

// Регистрация
app.post('/signup', async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const existing = await User.findOne({ email });
        if (existing) {
            return res.json({ success: false, message: "Этот email уже используется" });
        }

        const newUser = new User({ name, email, password });
        await newUser.save();
        res.json({ success: true, message: "Регистрация прошла успешно" });
    } catch (err) {
        console.error(err);
        res.json({ success: false, message: "Ошибка сервера, попробуйте позже" });
    }
});

// Вход
app.post('/signin', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email, password });
        if (!user) return res.json({ success: false, message: "Неверный email или пароль" });

        res.json({ success: true, name: user.name });
    } catch (err) {
        console.error(err);
        res.json({ success: false, message: "Ошибка сервера, попробуйте позже" });
    }
});

app.listen(3000, () => console.log('Server started on http://localhost:3000'));
