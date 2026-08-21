import sys
import unittest
from datetime import datetime, timedelta
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app import models
from app import gamification
from app.nlp_processor import NLPProcessor
from app.routers import games, users


class Stage1Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.processor = NLPProcessor()

    def setUp(self):
        self.engine = create_engine("sqlite:///:memory:", connect_args={"check_same_thread": False})
        models.Base.metadata.create_all(self.engine)
        self.session = sessionmaker(bind=self.engine)()
        self.user = models.User(
            username="tester",
            email="tester@example.com",
            hashed_password="unused",
            points=0,
            level="Beginner",
            streak=0,
            last_login=datetime.utcnow(),
        )
        self.other_user = models.User(
            username="other",
            email="other@example.com",
            hashed_password="unused",
            points=0,
            level="Beginner",
            streak=0,
            last_login=datetime.utcnow(),
        )
        self.session.add_all([self.user, self.other_user])
        self.session.commit()
        games.initialize_user_progress(self.user.id, self.session, self.user)
        games.initialize_user_progress(self.other_user.id, self.session, self.other_user)

    def tearDown(self):
        self.session.close()
        self.engine.dispose()

    def test_all_game_validators_accept_correct_and_reject_incorrect_answers(self):
        samples = {
            "tokenization": "Cats run.",
            "stopword_removal": "The cats run.",
            "pos_tagging": "Cats run.",
            "stemming": "Cats running.",
            "lemmatization": "The children ran.",
        }
        for task, text in samples.items():
            correct = self.processor.process_text(text, task)
            self.assertTrue(self.processor.validate_answer(correct, correct, task), task)
            self.assertFalse(self.processor.validate_answer([], correct, task), task)

        pos = self.processor.process_text("Cats run.", "pos_tagging")
        slash_format = [f"{word}/{tag}" for word, tag in pos]
        self.assertTrue(self.processor.validate_answer(slash_format, pos, "pos_tagging"))
        self.assertFalse(self.processor.validate_answer([{"word": "Cats", "tag": "NN"}], pos, "pos_tagging"))

    def test_invalid_task_and_empty_text_are_rejected(self):
        with self.assertRaises(Exception):
            games.generate_task(games.GenerateTaskRequest(task_type="unknown", input_text="text"))
        with self.assertRaises(Exception):
            games.generate_task(games.GenerateTaskRequest(task_type="tokenization", input_text="   "))

    def test_full_unlock_sequence_and_repeated_completion_points(self):
        texts = {
            "tokenization": "Cats run.",
            "stopword_removal": "The cats run.",
            "pos_tagging": "Cats run.",
            "stemming": "Cats running.",
            "lemmatization": "The children ran.",
        }
        task_types = list(texts)
        for index, task in enumerate(task_types):
            text = texts[task]
            correct = self.processor.process_text(text, task)
            answer = games.GameAnswer(
                user_id=self.user.id,
                task_type=task,
                input_text=text,
                user_answer=correct,
            )
            result = games.submit_answer(answer, self.session, self.user)
            self.assertTrue(result.is_correct)
            self.assertEqual(result.points_awarded, 30)
            self.assertEqual(self.user.points, (index + 1) * 30)

            repeat = games.submit_answer(answer, self.session, self.user)
            self.assertTrue(repeat.is_correct)
            self.assertEqual(repeat.points_awarded, 0)
            self.assertEqual(self.user.points, (index + 1) * 30)

            progress = self.session.query(models.UserProgress).filter_by(
                user_id=self.user.id, level_number=index + 1
            ).one()
            self.assertTrue(progress.is_completed)
            self.assertEqual(progress.attempts, 2)
            if index < 4:
                next_progress = self.session.query(models.UserProgress).filter_by(
                    user_id=self.user.id, level_number=index + 2
                ).one()
                self.assertTrue(next_progress.is_unlocked)

        self.assertEqual(self.user.level, "Advanced")

    def test_locked_level_and_user_mismatch_are_rejected(self):
        answer = games.GameAnswer(
            user_id=self.user.id,
            task_type="stopword_removal",
            input_text="The cat.",
            user_answer=["cat", "."],
        )
        with self.assertRaises(Exception):
            games.submit_answer(answer, self.session, self.user)

        mismatch = games.GameAnswer(
            user_id=self.other_user.id,
            task_type="tokenization",
            input_text="Cat.",
            user_answer=["Cat", "."],
        )
        with self.assertRaises(Exception):
            games.submit_answer(mismatch, self.session, self.user)

    def test_streak_counts_days_not_requests(self):
        self.user.streak = 0
        self.user.last_login = datetime.utcnow()
        gamification.record_activity(self.user)
        self.assertEqual(self.user.streak, 1)
        gamification.record_activity(self.user)
        self.assertEqual(self.user.streak, 1)
        self.user.last_login = datetime.utcnow() - timedelta(days=1)
        gamification.record_activity(self.user)
        self.assertEqual(self.user.streak, 2)
        self.user.last_login = datetime.utcnow() - timedelta(days=3)
        gamification.record_activity(self.user)
        self.assertEqual(self.user.streak, 1)


if __name__ == "__main__":
    unittest.main()
