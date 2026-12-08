from librelingo_types.data_types import Course
from librelingo_utils import get_dumb_opaque_id

from .challenge_types import (
    get_cards_challenge,
    get_chips_challenge,
    get_listening_challenge,
    get_options_challenge,
    get_reverse_chips_challenge,
    get_short_input_challenge,
)


def _make_challenges_using(callback, data_source, course: Course):
    """
    Calls a callback function with an item (Word or Phrase)
    to create challenges. Each item in the data source will
    be used.
    """
    results = []
    for data_item in data_source:
        for challenge in callback(data_item, course):
            results.append(challenge)

    return results


def _challenge_mapper(challenge_types):
    """
    Returns a function that applies challenge types
    to a certain item (Word or Phrase), using the settings
    of the given course.
    """

    def map_challenge_creators(item, course: Course):
        challenges = []
        for challenge_type_callback in challenge_types:
            for challenge in challenge_type_callback(item, course):
                challenges.append(challenge)

        return challenges

    return map_challenge_creators


def _get_phrase_challenges(phrase, course: Course):
    "Generate challenges based on a Phrase"
    return _challenge_mapper(
        [
            get_options_challenge,
            get_listening_challenge,
            get_chips_challenge,
            get_reverse_chips_challenge,
        ]
    )(phrase, course)


def _get_word_challenges(word, course: Course):
    "Generate challenges based on a Word"
    return _challenge_mapper(
        [get_cards_challenge, get_short_input_challenge, get_listening_challenge]
    )(word, course)


def _get_extra_challenges(skill):
    """
    Normalizes optional extra challenges defined in a Skill YAML
    so each has an id, group, and priority.
    """
    extra_challenges = getattr(skill, "extra_challenges", None) or []
    results = []
    for index, challenge in enumerate(extra_challenges):
        challenge_copy = dict(challenge)
        challenge_type = challenge_copy.get("type", "extra")
        if "id" not in challenge_copy:
            challenge_copy["id"] = get_dumb_opaque_id(
                "ExtraChallenge",
                f"{skill.id}:{index}:{challenge_type}:{challenge_copy.get('prompt', '')}",
                challenge_type,
            )
        if "group" not in challenge_copy:
            challenge_copy["group"] = challenge_copy["id"]
        if "priority" not in challenge_copy:
            challenge_copy["priority"] = 3
        results.append(challenge_copy)
    return results


def _get_challenges_data(skill, course: Course):
    """
    Generates challenges for a certain Skill
    """
    base_challenges = sum(
        [
            _make_challenges_using(_get_phrase_challenges, skill.phrases, course),
            _make_challenges_using(_get_word_challenges, skill.words, course),
        ],
        start=[],
    )
    extra_challenges = _get_extra_challenges(skill)
    return base_challenges + extra_challenges if extra_challenges else base_challenges
