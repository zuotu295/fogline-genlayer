"""Run actual state transitions with a local substitute for GenVM host services."""
import json
import sys
import types
import unittest
from unittest.mock import patch


class Map(dict):
    pass


host = types.ModuleType("genlayer")
host.gl = types.SimpleNamespace(
    Contract=object,
    public=types.SimpleNamespace(view=lambda f: f, write=lambda f: f),
    message=types.SimpleNamespace(sender_address="alice"),
    vm=types.SimpleNamespace(UserError=ValueError),
)
host.Address = str
host.u256 = int
host.TreeMap = Map
sys.modules["genlayer"] = host
from contracts import main as m


class Rules(unittest.TestCase):
    def setUp(self):
        self.game = m.Fogline()

    def test_tie_is_polarity_independent(self):
        for bit in range(4):
            a, p = m.partition(list(range(16)), [[bit, 0]])
            b, q = m.partition(list(range(16)), [[bit, 1]])
            self.assertEqual(p, q)
            self.assertNotEqual(a, b)
            self.assertEqual(len(p), 8)

    def test_conjunction_keeps_larger_side(self):
        answer, pool = m.partition(list(range(16)), [[0, 0], [1, 0]])
        self.assertFalse(answer)
        self.assertEqual(len(pool), 12)

    def test_no_progress(self):
        with self.assertRaisesRegex(ValueError, "NO_INFORMATION"):
            m.partition([0, 2], [[0, 0]])

    def test_rounds_and_terminal_lock(self):
        for i in range(4):
            with patch.object(m, "interpret", return_value=[[i, 1]]):
                self.game.signal("bay", "Question?", i)
        row = json.loads(self.game.voyage("alice", "bay"))
        self.assertEqual(row["state"], "FOUND")
        self.assertEqual(row["pool"], [0])
        with self.assertRaisesRegex(ValueError, "STALE_TURN"):
            self.game.signal("bay", "Another?", 4)
        self.assertEqual(self.game.voyage("bob", "bay"), "{}")

    def test_loss_after_five(self):
        for i, (a, b) in enumerate([(0, 1), (0, 2), (0, 3), (1, 2), (1, 3)]):
            with patch.object(m, "interpret", return_value=[[a, 1], [b, 1]]):
                self.game.signal("bay", "Both?", i)
        self.assertEqual(json.loads(self.game.voyage("alice", "bay"))["state"], "LOST")

    def test_invalid_filter(self):
        with patch.object(m, "interpret", return_value=[]), self.assertRaises(ValueError):
            self.game.signal("bay", "Why here?", 0)
        self.assertEqual(self.game.voyage("alice", "bay"), "{}")
