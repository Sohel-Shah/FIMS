const express = require('express');
const app = express();
const port = 5002;

app.get('/', (req, res) => {
    res.send('Hello World!');
});

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
    // Keep the process alive explicitly just in case (though listen should do it)
    setInterval(() => {
        console.log('Heartbeat');
    }, 5000);
});
