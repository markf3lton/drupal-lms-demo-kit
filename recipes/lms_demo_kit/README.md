# LMS Demo Kit recipe

Layers a complete LMS onto an existing Drupal site: course and class group types, activity types, LMS roles, course views, and demo course content. See [`recipe.yml`](recipe.yml) for the modules it installs.

While all native Drupal LMS functions work, some of the optional modules the recipe enables need admin configuration before they can be used:

- **FillPDF** (certificates): needs `pdftk` installed on the server. Upload a fillable PDF as a FillPDF form, choose it in the course's **Certificate** field, grant `publish all pdfs` to the roles that download certificates, and place the `certificate_link` view as a block.
- **xAPI** (`lms_xapi`, `lrs_xapi`): set the LRS endpoint, username and password at `/admin/lms/settings/xapi` and `/admin/lms/settings/lrs-xapi`, then add an activity type that uses the xAPI plugin.
- **Focus mode** (`lms_focus_mode`): off by default; choose a default at `/admin/lms/settings/focus-mode`.

For a working example of each, see the [LMS Demo Kit](https://github.com/markf3lton/drupal-lms-demo-kit) and its README.
