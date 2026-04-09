const mysql = require('mysql2/promise');

async function testEvent() {
    const pool = mysql.createPool({
        host: 'localhost',
        user: 'root',
        password: 'saran@2005',
        database: 'smart_parking'
    });

    try {
        const [slots] = await pool.query("SELECT * FROM parking_slot");
        console.log("All Slots:\n", slots);
        pool.end();
    } catch(e) {
        console.error(e);
        pool.end();
    }
}
testEvent();
