# R Script for Data Mining
# In a real environment, this would use libraries like 'cluster' or 'ggplot2'

# Simulating data mining output
trends <- c(12, 18, 24, 20, 35, 42)
clusters <- data.frame(
  type = c("Organic", "Plastic", "Metal", "Glass"),
  count = c(45, 30, 15, 10)
)

# Output as JSON for Node.js to consume
cat(paste0('{"trends": [', paste(trends, collapse=","), '], "clusters": ', 
    '[' , paste(apply(clusters, 1, function(x) paste0('{"type": "', x[1], '", "count": ', x[2], '}')), collapse=","), ']}'))
