
const express = require("express");
const { db } = require("../config/db");

const router = express.Router();


// ======================================
// CHECK LOGIN
// ======================================

function requireLogin(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Please login first."
        });
    }

    next();
}


// ======================================
// GET ALL SUBJECTS
// ======================================

router.get("/subjects", async (req, res) => {
    try {
        const [subjects] = await db.execute(
            `SELECT subject_id, subject_name
             FROM subjects
             ORDER BY subject_name`
        );

        res.json(subjects);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Unable to load subjects."
        });
    }
});


// ======================================
// ADD A NEW SUBJECT
// ======================================

router.post("/subjects", requireLogin, async (req, res) => {
    try {
        const { subject_name } = req.body;

        if (!subject_name || !subject_name.trim()) {
            return res.status(400).json({
                message: "Please enter a subject name."
            });
        }

        const name = subject_name.trim();

        if (name.length > 100) {
            return res.status(400).json({
                message: "Subject name must be under 100 characters."
            });
        }

        await db.execute(
            "INSERT IGNORE INTO subjects (subject_name) VALUES (?)",
            [name]
        );

        const [subjects] = await db.execute(
            `SELECT subject_id, subject_name
             FROM subjects
             WHERE LOWER(TRIM(subject_name)) = LOWER(TRIM(?))`,
            [name]
        );

        res.status(201).json({
            message: "Subject is available!",
            subject: subjects[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Unable to add this subject."
        });
    }
});


// ======================================
// POST A NEW DOUBT + NOTIFICATIONS
// ======================================

router.post("/", requireLogin, async (req, res) => {
    try {
        const { title, description, subject_id } = req.body;
        const user = req.session.user;

        if (String(user.role).trim().toLowerCase() !== "student") {
            return res.status(403).json({
                message: "Only students can post doubts."
            });
        }

        if (
            !title || !title.trim() ||
            !description || !description.trim() ||
            !subject_id
        ) {
            return res.status(400).json({
                message: "Please complete all fields."
            });
        }

        const [subjects] = await db.execute(
            `SELECT subject_id, subject_name
             FROM subjects
             WHERE subject_id = ?`,
            [subject_id]
        );

        if (subjects.length === 0) {
            return res.status(400).json({
                message: "Please select a valid subject."
            });
        }

        const subjectName = subjects[0].subject_name;

        const [result] = await db.execute(
            `INSERT INTO doubts
            (user_id, subject_id, title, description)
            VALUES (?, ?, ?, ?)`,
            [
                user.user_id,
                subject_id,
                title.trim(),
                description.trim()
            ]
        );

        const doubtId = result.insertId;

        const [matchingUsers] = await db.execute(
            `SELECT user_id
             FROM users
             WHERE user_id != ?
             AND LOWER(TRIM(specialization)) = LOWER(TRIM(?))
             AND LOWER(TRIM(role)) IN ('student', 'teacher')`,
            [user.user_id, subjectName]
        );

        console.log("Question subject:", subjectName);
        console.log("Question posted by:", user.user_id);
        console.log("Matching users:", matchingUsers);

        if (matchingUsers.length > 0) {
            const notificationValues = matchingUsers.map(
                (matchedUser) => [
                    matchedUser.user_id,
                    doubtId,
                    `A new ${subjectName} question has been posted.`
                ]
            );

            await db.query(
                `INSERT INTO notifications
                (recipient_user_id, doubt_id, message)
                VALUES ?`,
                [notificationValues]
            );

            console.log(
                "Notifications created for:",
                matchingUsers.length,
                "users."
            );

        } else {
            console.log("No matching users found.");
        }

        res.status(201).json({
            message: "Your doubt has been posted successfully!",
            doubt_id: doubtId,
            notified_users: matchingUsers.length
        });

    } catch (error) {
        console.error("Post doubt error:", error);

        res.status(500).json({
            message: "Unable to post your doubt."
        });
    }
});


// ======================================
// GET ALL DOUBTS
// ======================================

router.get("/", requireLogin, async (req, res) => {
    try {
        const [doubts] = await db.execute(
            `SELECT
                doubts.doubt_id,
                doubts.user_id,
                doubts.subject_id,
                doubts.title,
                doubts.description,
                doubts.status,
                doubts.created_at,
                users.full_name,
                users.role,
                subjects.subject_name
            FROM doubts
            JOIN users
                ON doubts.user_id = users.user_id
            JOIN subjects
                ON doubts.subject_id = subjects.subject_id
            ORDER BY doubts.created_at DESC`
        );

        res.json(doubts);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Unable to load doubts."
        });
    }
});


// ======================================
// EDIT A QUESTION
// ======================================

router.put("/:doubtId", requireLogin, async (req, res) => {
    try {
        const { doubtId } = req.params;
        const { title, description, subject_id } = req.body;
        const user = req.session.user;

        if (String(user.role).trim().toLowerCase() !== "student") {
            return res.status(403).json({
                message: "Only students can edit questions."
            });
        }

        if (
            !title || !title.trim() ||
            !description || !description.trim() ||
            !subject_id
        ) {
            return res.status(400).json({
                message: "Please complete all fields."
            });
        }

        const [subjects] = await db.execute(
            "SELECT subject_id FROM subjects WHERE subject_id = ?",
            [subject_id]
        );

        if (subjects.length === 0) {
            return res.status(400).json({
                message: "Please select a valid subject."
            });
        }

        const [doubts] = await db.execute(
            `SELECT doubt_id
             FROM doubts
             WHERE doubt_id = ? AND user_id = ?`,
            [doubtId, user.user_id]
        );

        if (doubts.length === 0) {
            return res.status(404).json({
                message: "Question not found or you are not its owner."
            });
        }

        await db.execute(
            `UPDATE doubts
             SET title = ?, description = ?, subject_id = ?
             WHERE doubt_id = ? AND user_id = ?`,
            [
                title.trim(),
                description.trim(),
                subject_id,
                doubtId,
                user.user_id
            ]
        );

        res.json({
            message: "Your question has been updated successfully!"
        });

    } catch (error) {
        console.error("Edit doubt error:", error);

        res.status(500).json({
            message: "Unable to update your question."
        });
    }
});


// ======================================
// DELETE A QUESTION
// ======================================

router.delete("/:doubtId", requireLogin, async (req, res) => {
    let connection;

    try {
        const { doubtId } = req.params;
        const user = req.session.user;

        if (String(user.role).trim().toLowerCase() !== "student") {
            return res.status(403).json({
                message: "Only students can delete questions."
            });
        }

        connection = await db.getConnection();

        await connection.beginTransaction();

        const [doubts] = await connection.execute(
            `SELECT doubt_id
             FROM doubts
             WHERE doubt_id = ? AND user_id = ?`,
            [doubtId, user.user_id]
        );

        if (doubts.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                message: "Question not found or you are not its owner."
            });
        }

        await connection.execute(
            "DELETE FROM notifications WHERE doubt_id = ?",
            [doubtId]
        );

        await connection.execute(
            "DELETE FROM answers WHERE doubt_id = ?",
            [doubtId]
        );

        await connection.execute(
            `DELETE FROM doubts
             WHERE doubt_id = ? AND user_id = ?`,
            [doubtId, user.user_id]
        );

        await connection.commit();

        res.json({
            message: "Your question has been deleted successfully!"
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error("Delete doubt error:", error);

        res.status(500).json({
            message: "Unable to delete your question."
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
});


// ======================================
// GET ANSWERS FOR A QUESTION
// ======================================

router.get("/:doubtId/answers", requireLogin, async (req, res) => {
    try {
        const { doubtId } = req.params;

        const [answers] = await db.execute(
            `SELECT
                answers.answer_id,
                answers.doubt_id,
                answers.user_id,
                answers.answer_text,
                answers.is_accepted,
                answers.created_at,
                users.full_name,
                users.role
            FROM answers
            JOIN users
                ON answers.user_id = users.user_id
            WHERE answers.doubt_id = ?
            ORDER BY answers.created_at ASC`,
            [doubtId]
        );

        res.json(answers);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Unable to load answers."
        });
    }
});


// ======================================
// POST AN ANSWER
// ======================================

router.post("/:doubtId/answers", requireLogin, async (req, res) => {
    try {
        const { doubtId } = req.params;
        const { answer_text } = req.body;
        const user = req.session.user;

        if (!answer_text || !answer_text.trim()) {
            return res.status(400).json({
                message: "Please write an answer."
            });
        }

        const [doubts] = await db.execute(
            "SELECT doubt_id FROM doubts WHERE doubt_id = ?",
            [doubtId]
        );

        if (doubts.length === 0) {
            return res.status(404).json({
                message: "Question not found."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO answers
            (doubt_id, user_id, answer_text)
            VALUES (?, ?, ?)`,
            [doubtId, user.user_id, answer_text.trim()]
        );

        res.status(201).json({
            message: "Your answer has been posted successfully!",
            answer_id: result.insertId
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Unable to post your answer."
        });
    }
});


// ======================================
// EDIT AN ANSWER
// ======================================

router.put("/:doubtId/answers/:answerId", requireLogin, async (req, res) => {
    try {
        const { doubtId, answerId } = req.params;
        const { answer_text } = req.body;
        const user = req.session.user;

        if (!answer_text || !answer_text.trim()) {
            return res.status(400).json({
                message: "Please write an answer."
            });
        }

        const [answers] = await db.execute(
            `SELECT answer_id
             FROM answers
             WHERE answer_id = ?
             AND doubt_id = ?
             AND user_id = ?`,
            [answerId, doubtId, user.user_id]
        );

        if (answers.length === 0) {
            return res.status(404).json({
                message: "Answer not found or you are not its owner."
            });
        }

        await db.execute(
            `UPDATE answers
             SET answer_text = ?
             WHERE answer_id = ?
             AND doubt_id = ?
             AND user_id = ?`,
            [
                answer_text.trim(),
                answerId,
                doubtId,
                user.user_id
            ]
        );

        res.json({
            message: "Your answer has been updated successfully!"
        });

    } catch (error) {
        console.error("Edit answer error:", error);

        res.status(500).json({
            message: "Unable to update your answer."
        });
    }
});


// ======================================
// DELETE AN ANSWER
// ======================================

router.delete("/:doubtId/answers/:answerId", requireLogin, async (req, res) => {
    try {
        const { doubtId, answerId } = req.params;
        const user = req.session.user;

        const [result] = await db.execute(
            `DELETE FROM answers
             WHERE answer_id = ?
             AND doubt_id = ?
             AND user_id = ?`,
            [answerId, doubtId, user.user_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Answer not found or you are not its owner."
            });
        }

        res.json({
            message: "Your answer has been deleted successfully!"
        });

    } catch (error) {
        console.error("Delete answer error:", error);

        res.status(500).json({
            message: "Unable to delete your answer."
        });
    }
});


// ======================================
// ACCEPT AN ANSWER
// ======================================

router.put(
    "/:doubtId/answers/:answerId/accept",
    requireLogin,
    async (req, res) => {

        let connection;

        try {
            const { doubtId, answerId } = req.params;
            const user = req.session.user;

            connection = await db.getConnection();

            await connection.beginTransaction();

            // Check question ownership

            const [doubts] = await connection.execute(
                `SELECT user_id
                 FROM doubts
                 WHERE doubt_id = ?`,
                [doubtId]
            );

            if (doubts.length === 0) {
                await connection.rollback();

                return res.status(404).json({
                    message: "Question not found."
                });
            }

            if (Number(doubts[0].user_id) !== Number(user.user_id)) {
                await connection.rollback();

                return res.status(403).json({
                    message: "Only the question owner can accept an answer."
                });
            }

            // Check whether the answer belongs to this question

            const [answers] = await connection.execute(
                `SELECT answer_id
                 FROM answers
                 WHERE answer_id = ?
                 AND doubt_id = ?`,
                [answerId, doubtId]
            );

            if (answers.length === 0) {
                await connection.rollback();

                return res.status(404).json({
                    message: "Answer not found."
                });
            }

            // Reset all answers for this question

            await connection.execute(
                `UPDATE answers
                 SET is_accepted = 0
                 WHERE doubt_id = ?`,
                [doubtId]
            );

            // Accept the selected answer

            await connection.execute(
                `UPDATE answers
                 SET is_accepted = 1
                 WHERE answer_id = ?
                 AND doubt_id = ?`,
                [answerId, doubtId]
            );

            await connection.commit();

            res.json({
                success: true,
                message: "Answer accepted successfully!"
            });

        } catch (error) {

            if (connection) {
                await connection.rollback();
            }

            console.error("Accept answer error:", error);

            res.status(500).json({
                message: "Unable to accept this answer."
            });

        } finally {

            if (connection) {
                connection.release();
            }

        }
    }
);


// ======================================
// GET USER NOTIFICATIONS
// ======================================

router.get("/notifications", requireLogin, async (req, res) => {
    try {
        const userId = req.session.user.user_id;

        const [notifications] = await db.execute(
            `SELECT
                notification_id,
                doubt_id,
                message,
                is_read,
                created_at
             FROM notifications
             WHERE recipient_user_id = ?
             ORDER BY created_at DESC`,
            [userId]
        );

        res.json(notifications);

    } catch (error) {
        console.error("Notification error:", error);

        res.status(500).json({
            message: "Unable to load notifications."
        });
    }
});


// ======================================
// MARK NOTIFICATION AS READ
// ======================================

router.put(
    "/notifications/:notificationId/read",
    requireLogin,
    async (req, res) => {
        try {
            const userId = req.session.user.user_id;
            const { notificationId } = req.params;

            const [result] = await db.execute(
                `UPDATE notifications
                 SET is_read = TRUE
                 WHERE notification_id = ?
                 AND recipient_user_id = ?`,
                [notificationId, userId]
            );

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Notification not found."
                });
            }

            res.json({
                message: "Notification marked as read."
            });

        } catch (error) {
            console.error("Mark notification error:", error);

            res.status(500).json({
                message: "Unable to update notification."
            });
        }
    }
);


// ======================================
// EXPORT ROUTER
// ======================================

module.exports = router;
