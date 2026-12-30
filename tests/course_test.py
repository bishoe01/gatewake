import unittest
from tools.course import LEGS, verify, HZ, build


class RouteTests(unittest.TestCase):
    def test_counts_and_time(self):
        t = build()
        self.assertEqual(t['total'], 51 * HZ)
        self.assertEqual(sum(k == 'raft' for _, _, _, _, seq in LEGS for _, k, _ in seq), 12)

    def test_conflict(self):
        name, secs, speed, wind, seq = LEGS[0]
        with self.assertRaises(ValueError):
            verify([(name, secs, speed, wind, seq + [(3.4, 'cell', 505)])] + LEGS[1:])

    def test_late_pickup(self):
        name, secs, speed, wind, seq = LEGS[0]
        with self.assertRaises(ValueError):
            verify([(name, secs, speed, wind, seq + [(20, 'crate', 505)])] + LEGS[1:])

    def test_wind_limit(self):
        name, secs, speed, _, seq = LEGS[0]
        with self.assertRaises(ValueError):
            verify([(name, secs, speed, 240, seq)] + LEGS[1:])
