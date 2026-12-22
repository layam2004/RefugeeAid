"""
generate_dataset.py
────────────────────────────────────────────────────────────────────────────
Builds ml/datasets/emergency_dataset.csv — the labeled training data for the
Emergency Category + Severity classifiers used by RefugeeAid.

DATASET SOURCE / DOCUMENTATION
-------------------------------
No existing public dataset labels free-text refugee/crisis reports with the
exact (category, severity) taxonomy this project needs. This dataset was
therefore CURATED for this project: it is built from realistic phrase
templates covering 8 emergency categories x 4 severity levels, combined with
randomized subjects/details/paraphrasing to produce natural-language variety
(not just repeated keywords), so a classifier trained on it must learn
generalizable textual patterns rather than a single fixed keyword per class.

Categories : Medical, Shelter, Food, Violence, Legal, Employment,
             Transportation, Other
Severities : Low, Medium, High, Critical

Run:  python3 ml/datasets/generate_dataset.py
Output: ml/datasets/emergency_dataset.csv
"""
import csv
import random
import itertools
import os

random.seed(42)

SUBJECTS = [
    "I", "my daughter", "my son", "my elderly father", "my elderly mother",
    "my pregnant wife", "my husband", "my brother", "my sister",
    "our whole family", "my grandmother", "the child next to me", "my neighbor",
    "a friend traveling with us", "my baby",
]

TEMPLATES = {
    "Medical": {
        "Critical": [
            "{s} am bleeding heavily and can't stop it, we need a doctor right now",
            "{s} is having a heart attack and is not breathing properly",
            "{s} collapsed and is unconscious, please send emergency medical help immediately",
            "{s} was in a serious accident and is losing a lot of blood",
            "{s} is having a severe allergic reaction and can barely breathe",
            "{s} is in labor and something is going badly wrong, we need a hospital now",
            "{s} was stabbed and is bleeding badly, we need urgent medical attention",
            "{s} is choking and cannot breathe at all right now",
            "{s} has severe burns all over and is in agony, need urgent care",
            "{s} overdosed on medication and is barely responsive",
        ],
        "High": [
            "{s} has a very high fever and has been vomiting for hours",
            "{s} broke a bone and is in severe pain, we need to reach a hospital",
            "{s} has chest pain and is struggling to breathe",
            "{s} has a deep wound that needs stitches soon",
            "{s} is severely dehydrated and getting weaker by the hour",
            "{s} has a badly infected wound that is getting worse",
            "{s} fainted suddenly and is disoriented since waking up",
        ],
        "Medium": [
            "{s} has been sick for two days with a fever and needs to see a doctor",
            "{s} twisted an ankle and it is swelling up, need a clinic nearby",
            "{s} needs medicine for a chronic condition and we ran out",
            "{s} has a bad cough and cold that isn't improving",
            "{s} has a rash that keeps spreading and is worried about it",
            "{s} needs a follow-up check after a recent illness",
        ],
        "Low": [
            "{s} has a minor headache and would like to know where a pharmacy is",
            "{s} needs a routine checkup, is there a clinic nearby",
            "{s} wants advice on where to get basic first aid supplies",
            "{s} would like a general health consultation sometime this week",
            "{s} wants to know the clinic opening hours nearby",
        ],
    },
    "Shelter": {
        "Critical": [
            "{s} have nowhere to sleep tonight and it is freezing outside with a small child",
            "{s} were forced out of our tent and have no shelter in this storm",
            "{s} are sleeping on the street with a newborn baby and no cover",
            "{s} shelter collapsed in the storm and we have nowhere safe to go",
        ],
        "High": [
            "{s} lost our shelter and need a place to stay tonight urgently",
            "{s} current shelter flooded and we need somewhere safe immediately",
            "{s} have been without proper shelter for three days now",
            "{s} tent was destroyed and we urgently need a replacement place to stay",
        ],
        "Medium": [
            "{s} are staying in a temporary place but it is overcrowded, need alternative housing",
            "{s} need help finding a shelter for the next few weeks",
            "{s} current housing is unsafe and we would like to relocate soon",
        ],
        "Low": [
            "{s} would like information about shelters available in this area",
            "{s} are looking for a long-term housing option, not urgent",
            "{s} want to know how to apply for permanent housing later on",
        ],
    },
    "Food": {
        "Critical": [
            "{s} have not eaten anything in three days and are extremely weak",
            "{s} baby has had nothing to eat since yesterday, we urgently need food",
            "{s} are starving and have no food left at all for the children",
        ],
        "High": [
            "{s} ran out of food completely and have young children with us",
            "{s} have had almost nothing to eat for two days",
            "{s} food supply was stolen and we have nothing left to eat today",
        ],
        "Medium": [
            "{s} need food assistance for this week, our supplies are running low",
            "{s} are looking for a food bank or community kitchen nearby",
            "{s} would like to register for a weekly food ration",
        ],
        "Low": [
            "{s} would like to know where the nearest food distribution point is",
            "{s} want information about meal programs in the area",
            "{s} is curious about food voucher programs available here",
        ],
    },
    "Violence": {
        "Critical": [
            "{s} is being attacked right now and needs help immediately",
            "someone is trying to break into where {s} are staying and we are scared for our lives",
            "{s} is being threatened with a weapon right now",
            "{s} is trapped in a violent situation right now and needs rescue",
        ],
        "High": [
            "{s} was assaulted earlier today and is badly shaken and hurt",
            "{s} is being harassed and followed and does not feel safe",
            "{s} was robbed violently and is frightened to go back there",
        ],
        "Medium": [
            "{s} has been receiving threats from someone in the camp",
            "{s} does not feel safe walking alone at night here",
            "{s} had a heated confrontation with another resident and feels unsafe now",
        ],
        "Low": [
            "{s} would like advice on personal safety in this area",
            "{s} wants to report a minor dispute with a neighbor",
            "{s} would like information about the security patrol schedule",
        ],
    },
    "Legal": {
        "Critical": [
            "{s} is about to be deported tomorrow and needs urgent legal help",
            "{s} was detained and we don't know our rights, please help immediately",
            "{s} has a court hearing in a few hours and has no legal representation",
        ],
        "High": [
            "{s} received an urgent legal notice and doesn't understand what to do",
            "{s} needs help with an asylum application deadline this week",
            "{s} documents were confiscated and legal status is now at risk",
        ],
        "Medium": [
            "{s} needs help understanding refugee status documentation",
            "{s} wants guidance on the visa renewal process",
            "{s} would like to schedule a consultation about residency status",
        ],
        "Low": [
            "{s} has a general question about legal aid services available here",
            "{s} would like information about registering with authorities",
            "{s} wants to know which documents are needed for registration",
        ],
    },
    "Employment": {
        "Critical": [
            "{s} has no income at all and cannot support the family anymore, desperate for any work",
            "{s} is about to be evicted because of unpaid rent and needs a job immediately",
        ],
        "High": [
            "{s} lost our only source of income this week and urgently need a job",
            "{s} has been unemployed for a long time and savings are gone",
            "{s} was suddenly fired and needs new work as soon as possible",
        ],
        "Medium": [
            "{s} is looking for work and has skills in cooking and cleaning",
            "{s} wants to find a job to support the family",
            "{s} would like help preparing a resume for job applications",
        ],
        "Low": [
            "{s} would like information about job training programs",
            "{s} is curious what job opportunities exist in this area",
            "{s} wants to know how to register with the local job center",
        ],
    },
    "Transportation": {
        "Critical": [
            "{s} is stranded on the road at night with no way to reach safety",
            "{s} vehicle broke down in a dangerous area and we need help now",
            "{s} is stuck in a flooded area and cannot move to safety without transport",
        ],
        "High": [
            "{s} need urgent transport to reach the hospital",
            "{s} missed the last transport and are stuck far from shelter",
            "{s} have no way to reach the clinic before it closes and it is urgent",
        ],
        "Medium": [
            "{s} need help arranging transport to the registration center",
            "{s} would like information on transport options to the city",
            "{s} wants to know the cost of transport to the nearest town",
        ],
        "Low": [
            "{s} wants to know the bus schedule to the nearest town",
            "{s} is asking about transport routes in the area",
            "{s} would like a map of available transport services",
        ],
    },
    "Other": {
        "Critical": [
            "{s} is missing and we have not heard from them since yesterday, we are extremely worried",
            "{s} disappeared during the crossing and we fear the worst",
        ],
        "High": [
            "{s} lost all identification documents and needs help urgently",
            "{s} is separated from family and needs urgent help reconnecting",
            "{s} phone and all contacts were lost and we cannot reach relatives",
        ],
        "Medium": [
            "{s} needs help finding lost belongings after the move",
            "{s} would like assistance registering the children for school",
            "{s} wants help finding a language class to attend",
        ],
        "Low": [
            "{s} has a general question about services available here",
            "{s} would like information about community activities",
            "{s} wants to know who to contact for general questions",
        ],
    },
}


def build_rows():
    rows = []
    template_id = 0
    for category, sev_map in TEMPLATES.items():
        for severity, templates in sev_map.items():
            for template in templates:
                # Pair each template with several different subjects for
                # lexical variety beyond the template's fixed keywords.
                # `template_id` tags every variant of the SAME template so
                # train/test splitting can keep all of a template's paraphrase
                # variants on the same side — otherwise near-duplicate rows
                # leak between train and test and inflate accuracy unfairly.
                subjects_sample = random.sample(SUBJECTS, k=min(6, len(SUBJECTS)))
                for subject in subjects_sample:
                    text = template.format(s=subject)
                    text = text[0].upper() + text[1:]
                    rows.append({
                        "text": text, "category": category, "severity": severity,
                        "template_id": template_id,
                    })
                template_id += 1
    random.shuffle(rows)
    return rows


def main():
    rows = build_rows()
    out_path = os.path.join(os.path.dirname(__file__), "emergency_dataset.csv")
    with open(out_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["text", "category", "severity", "template_id"])
        writer.writeheader()
        writer.writerows(rows)
    print(f"Wrote {len(rows)} rows to {out_path}")


if __name__ == "__main__":
    main()
