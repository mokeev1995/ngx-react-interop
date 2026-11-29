---
keyword: ExamplesPage
---

Every scenario the library supports, the guide that explains it and its live demo.

{% for scenario in NgDocPage.data.scenarios %}
- **{{ scenario.name | escape }}** — `{{ scenario.en }}`{% if scenario.demo %}, demo `{{ scenario.demo }}`{% endif %}
{% endfor %}
