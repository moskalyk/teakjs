|%
+$  recipes=(list recipe)
+$  recipe 
  $:  category=@ta
      title=@ta
      slug=@ta
      description=@ta
      ingredients=(list ingredient)
      nutritionFacts=nutritionFact
      steps=(list @t)
==
+$  ingredient
  $:  quantity=@ud
      title=@t
      measurement=measurement
==
+$  measurement
  $%  [%measured =unit]
==
+$  unit  ?(%g %cup %ml %mg %q %tbsp %tsp %oz %lb)
--
