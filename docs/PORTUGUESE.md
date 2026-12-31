# European Portuguese

The language menu in Quick settings persists on the device under coach-language. English is the default. The render layer in src/i18n translates display strings only. Keep source SAN, FEN, IDs, player data and the English lesson records unchanged. Keep formatting parameters such as {0} in localized messages. Test offline round trips with tests/pt-qa.cjs.

The interface, beginner exercises, roadmap stage titles and objectives, and drill and opening line titles use the curated pt-home, pt-basic, pt-trainers and pt-roadmap dictionaries in src. The optional pt-assisted dictionary supplies additional machine translations of course text. It is not independently chess-reviewed. It falls back to English for missing strings. The original verified lines are the reference.

Assisted translations were generated locally with the Argos Translate English to Portuguese 1.9 model derived from OPUS-MT, with chess terminology adjustments and checks for preserved move and square tokens. Model credits include Jörg Tiedemann and Santhosh Thottingal, OPUS-MT — Building open translation services for the World, EAMT 2020. The original model is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Argos model index](https://github.com/argosopentech/argospm-index). No translation model, service or network access is required at runtime.
