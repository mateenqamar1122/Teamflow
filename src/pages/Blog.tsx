import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Calendar, User, ArrowRight, Search, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Blog() {
  const navigate = useNavigate();

  const featuredPost = {
    title: "The Future of Remote Team Collaboration: 5 Trends to Watch in 2024",
    excerpt: "Discover the emerging trends that will shape how distributed teams work together, from AI-powered workflows to immersive virtual workspaces.",
    author: "Sarah Johnson",
    date: "November 15, 2024",
    readTime: "8 min read",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=400&fit=crop",
    category: "Trends"
  };

  const posts = [
    {
      title: "Building High-Performance Remote Teams: A Complete Guide",
      excerpt: "Learn proven strategies for creating and managing successful remote teams that deliver exceptional results.",
      author: "Michael Chen",
      date: "November 12, 2024",
      readTime: "6 min read",
      image: "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=400&h=250&fit=crop",
      category: "Leadership"
    },
    {
      title: "Mastering Agile Project Management with TeamFlow",
      excerpt: "Step-by-step guide to implementing agile methodologies using TeamFlow's powerful project management tools.",
      author: "Emily Rodriguez",
      date: "November 10, 2024",
      readTime: "5 min read",
      image: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400&h=250&fit=crop",
      category: "Tutorial"
    }
  ];

  const categories = ["All", "Trends", "Leadership", "Tutorial", "Research", "Security"];

  return (
    <div className="min-h-screen bg-background">
      <section className="py-24 px-6 bg-gradient-to-br from-background to-secondary/30">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              TeamFlow Blog
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto">
              Insights, tutorials, and best practices for modern team collaboration
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 px-6">
        <div className="container mx-auto max-w-6xl">
          <Card className="rounded-3xl border-border/40 overflow-hidden shadow-lg">
            <div className="grid md:grid-cols-2 gap-0">
              <div className="p-12 flex flex-col justify-center">
                <Badge className="w-fit mb-4 bg-primary/10 text-primary">
                  Featured
                </Badge>
                <h2 className="text-3xl md:text-4xl font-bold mb-4 leading-tight">
                  {featuredPost.title}
                </h2>
                <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                  {featuredPost.excerpt}
                </p>
                <Button className="w-fit rounded-2xl">
                  Read Article
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
              <div className="h-64 md:h-auto">
                <img
                  src={featuredPost.image}
                  alt={featuredPost.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </Card>
        </div>
      </section>

      <section className="py-12 px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post, index) => (
              <Card key={index} className="rounded-3xl border-border/40 overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer group">
                <div className="aspect-video overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xl leading-tight group-hover:text-primary transition-colors">
                    {post.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-muted-foreground mb-4">{post.excerpt}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
