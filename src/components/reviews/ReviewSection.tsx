import { useState } from "react";
import { Star, Edit, Trash2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useReviews } from "@/hooks/useReviews";
import { useAuth } from "@/hooks/useAuth";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface ReviewSectionProps {
  comicId: string;
}

export default function ReviewSection({ comicId }: ReviewSectionProps) {
  const { user } = useAuth();
  const { 
    reviews, 
    userReview, 
    averageRating, 
    totalReviews, 
    addReview, 
    updateReview, 
    deleteReview 
  } = useReviews(comicId);

  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [isSpoiler, setIsSpoiler] = useState(false);
  const [editingReview, setEditingReview] = useState<string | null>(null);
  const [showSpoilers, setShowSpoilers] = useState<string[]>([]);

  const handleSubmit = async () => {
    if (!user || rating === 0) return;

    if (userReview) {
      await updateReview.mutateAsync({
        reviewId: userReview.id,
        rating,
        reviewText: reviewText.trim() || undefined,
        isSpoiler,
      });
    } else {
      await addReview.mutateAsync({
        rating,
        reviewText: reviewText.trim() || undefined,
        isSpoiler,
      });
    }

    setRating(0);
    setReviewText("");
    setIsSpoiler(false);
    setEditingReview(null);
  };

  const handleEdit = (review: any) => {
    setRating(review.rating);
    setReviewText(review.review_text || "");
    setIsSpoiler(review.is_spoiler);
    setEditingReview(review.id);
  };

  const toggleSpoiler = (reviewId: string) => {
    setShowSpoilers(prev => 
      prev.includes(reviewId) 
        ? prev.filter(id => id !== reviewId)
        : [...prev, reviewId]
    );
  };

  const renderStars = (currentRating: number, interactive: boolean = false) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-5 w-5 cursor-pointer transition-colors ${
              star <= currentRating
                ? "fill-yellow-400 text-yellow-400"
                : "text-muted-foreground hover:text-yellow-400"
            }`}
            onClick={interactive ? () => setRating(star) : undefined}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Rating Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
            Recensioni
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold">{averageRating.toFixed(1)}</div>
              {renderStars(Math.round(averageRating))}
            </div>
            <div className="text-muted-foreground">
              {totalReviews} recensioni
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Review */}
      {user && (
        <Card>
          <CardHeader>
            <CardTitle>
              {userReview ? "Modifica la tua recensione" : "Scrivi una recensione"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Valutazione</Label>
              {renderStars(rating, true)}
            </div>

            <div className="space-y-2">
              <Label htmlFor="review">Recensione (opzionale)</Label>
              <Textarea
                id="review"
                placeholder="Condividi la tua opinione su questo fumetto..."
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                rows={4}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="spoiler"
                checked={isSpoiler}
                onCheckedChange={setIsSpoiler}
              />
              <Label htmlFor="spoiler">Contiene spoiler</Label>
            </div>

            <div className="flex gap-2">
              <Button 
                onClick={handleSubmit}
                disabled={rating === 0 || addReview.isPending || updateReview.isPending}
              >
                {userReview ? "Aggiorna recensione" : "Pubblica recensione"}
              </Button>
              
              {editingReview && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setEditingReview(null);
                    setRating(userReview?.rating || 0);
                    setReviewText(userReview?.review_text || "");
                    setIsSpoiler(userReview?.is_spoiler || false);
                  }}
                >
                  Annulla
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.map((review) => (
          <Card key={review.id} className="animate-fade-in">
            <CardContent className="pt-6">
              <div className="flex justify-between items-start mb-4">
                <div className="space-y-2">
                  {renderStars(review.rating)}
                  <div className="text-sm text-muted-foreground">
                    {new Date(review.created_at).toLocaleDateString("it-IT")}
                  </div>
                </div>
                
                {user?.id === review.user_id && (
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(review)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Eliminare la recensione?</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <p>Sei sicuro di voler eliminare la tua recensione?</p>
                          <div className="flex justify-end gap-2">
                            <Button variant="outline">Annulla</Button>
                            <Button
                              variant="destructive"
                              onClick={() => deleteReview.mutate(review.id)}
                            >
                              Elimina
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                )}
              </div>

              {review.review_text && (
                <div className="space-y-2">
                  {review.is_spoiler && (
                    <Badge variant="destructive" className="flex items-center gap-1 w-fit">
                      <AlertTriangle className="h-3 w-3" />
                      Spoiler
                    </Badge>
                  )}
                  
                  {review.is_spoiler && !showSpoilers.includes(review.id) ? (
                    <div className="space-y-2">
                      <div className="text-muted-foreground italic">
                        Questa recensione contiene spoiler
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleSpoiler(review.id)}
                      >
                        Mostra spoiler
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-sm">{review.review_text}</p>
                      {review.is_spoiler && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleSpoiler(review.id)}
                        >
                          Nascondi spoiler
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        {reviews.length === 0 && (
          <Card>
            <CardContent className="text-center py-8">
              <Star className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="font-semibold mb-2">Nessuna recensione</h3>
              <p className="text-muted-foreground">
                Sii il primo a recensire questo fumetto!
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}