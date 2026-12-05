// Prénoms courants en France (avec leurs accents), pour corriger un prénom mal lu par la caméra
// (« Jute » → Julie, « Chioé » → Chloé). Les prénoms des inscrits de l'appli s'y ajoutent.
export const PRENOMS_COURANTS = `
Aaron Abdel Abdelkader Abdallah Abdou Adam Adel Adèle Adrien Adrienne Agathe Agnès Ahmed Aïcha Aimé
Alain Alban Albert Alexandra Alexandre Alexia Alexis Alfred Ali Alice Aline Alison Alix Alicia
Amandine Amaury Ambre Amélie Amine Amir Anaïs Anatole André Andréa Andrée Ange Angèle Angélique
Angélina Anissa Anna Anne Annabelle Annick Annie Anthony Antoine Antoinette Antonin Apolline Arnaud
Arthur Arianne Ariane Armand Arsène Audrey Augustin Aurélie Aurélien Aurore Axel Axelle Aymeric
Baptiste Barbara Basile Bastien Béatrice Benjamin Benoît Bérénice Bernadette Bernard Bertrand Blanche
Blandine Bruno Brigitte Camille Candice Capucine Carine Carla Carole Caroline Catherine Cécile Cédric
Céline Chantal Charlène Charles Charlie Charlotte Chloé Christelle Christian Christiane Christine
Christophe Chrystèle Claire Clara Clarisse Claude Claudine Clément Clémence Clémentine Cléo Clotilde
Colette Coline Corentin Corinne Cyril Cyrille Cynthia Damien Daniel Danièle Danielle David Delphine
Denis Denise Diane Didier Dimitri Dominique Dorian Dylan Eddy Edgar Edith Édith Edouard Édouard
Éléonore Eliane Éliane Élie Élisa Élisabeth Élise Ella Elliot Éloïse Élodie Élsa Elsa Emeline Émeline
Émile Émilie Emilien Émilien Emma Emmanuel Emmanuelle Enzo Éric Erwan Estelle Ethan Étienne Eugène
Eugénie Eva Ève Evan Fabien Fabienne Fabrice Fanny Farid Fatima Fatma Félix Fernand Fernande Flavie
Flavien Florence Florent Florian Francis Francine Franck François Françoise Frédéric Frédérique
Gabin Gabriel Gabrielle Gaël Gaëlle Gaëtan Garance Gaspard Gauthier Geneviève Georges Gérald Gérard
Germain Ghislaine Gilbert Gilles Ginette Gisèle Grégoire Grégory Guillaume Guy Gwenaëlle Hakim Hamza
Hélène Henri Henriette Hervé Hippolyte Hortense Hugo Hugues Ibrahim Inès Ines Irène Isabelle Ismaël
Ivan Jacqueline Jacques Jade James Jean Jeanne Jennifer Jérémie Jérémy Jérôme Jessica Jessy Jihong
Joël Joëlle Johan Johanna Jonathan Jordan Joseph Joséphine Josiane Josette Jules Julia Julie Julien
Juliette Justin Justine Karim Karine Kader Karima Kevin Kévin Khaled Killian Kylian Lara Laetitia
Laëtitia Laura Laure Laurence Laurent Léa Léna Léo Léon Léonie Léontine Lilou Lina Lionel Lisa Loïc
Lola Lou Louis Louise Luc Luca Lucas Lucie Lucien Lucienne Ludivine Ludovic Lydie Madeleine Maël
Maëlle Maëva Magali Malik Manon Marc Marcel Marcelle Margaux Margot Marguerite Maria Marianne Marie
Marine Mario Marion Marius Marlène Martin Martine Mathéo Mathias Mathieu Mathilde Mathis Matthieu
Maurice Maxence Maxime Mehdi Mélanie Mélissa Michael Michaël Michel Michèle Mickaël Mila Mohamed
Monique Morgan Morgane Muriel Myriam Nadia Nadine Nam Nathalie Nathan Nicolas Nicole Noah Noé Noël
Noémie Norbert Océane Odette Odile Olivia Olivier Ophélie Oscar Pascal Pascale Patricia Patrick
Paul Paule Pauline Perrine Philippe Pierre Pierrette Quentin Rachel Rachid Raphaël Raphaëlle Raymond
Rayan Régine Régis Rémi Rémy Renaud René Richard Robert Robin Rodolphe Roger Romain Romane Rose
Roselyne Sabine Sabrina Salomé Samia Samir Samuel Sandra Sandrine Sarah Sébastien Serge Simon
Simone Solène Sonia Sophie Stéphane Stéphanie Suzanne Sylvain Sylvie Tanguy Térence Théo Théodore
Thérèse Thi Thibault Thibaut Thierry Thomas Timothé Timothée Tom Tristan Valentin Valentine Valérie
Vanessa Venceslas Véronique Victor Victoria Vincent Violette Virgile Virginie Vivien Vivienne
Xavier Yacine Yann Yannick Yasmine Yohan Youssef Yves Yvette Yvonne Zoé
`
  .split(/\s+/)
  .filter(Boolean);
