import { useState } from 'react';
import { useComments } from '@/hooks/useComments';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { MessageCircle, Star, Check, X, Edit, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface CommentSectionProps {
  comicId: string;
  comicTitle: string;
}

export default function CommentSection({ comicId, comicTitle }: CommentSectionProps) {
  const { user, isAdmin } = useAuth();
  const { comments, loading, submitting, addComment, updateComment, deleteComment, approveComment, getAverageRating } = useComments(comicId);
  const [newComment, setNewComment] = useState('');
  const [newRating, setNewRating] = useState<string>('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [editRating, setEditRating] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const success = await addComment(
      newComment,
      newRating && newRating !== "0" ? parseInt(newRating) : undefined
    );

    if (success) {
      setNewComment('');
      setNewRating('0');
    }
  };

  const handleEdit = (comment: any) => {
    setEditingId(comment.id);
    setEditContent(comment.content);
    setEditRating(comment.rating ? comment.rating.toString() : '0');
  };

  const handleEditSubmit = async (commentId: string) => {
    const success = await updateComment(
      commentId,
      editContent,
      editRating && editRating !== "0" ? parseInt(editRating) : undefined
    );

    if (success) {
      setEditingId(null);
      setEditContent('');
      setEditRating('0');
    }
  };

  const handleDelete = async (commentId: string) => {
    if (confirm('Sei sicuro di voler eliminare questo commento?')) {
      await deleteComment(commentId);
    }
  };

  const averageRating = getAverageRating();

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              Commenti ({comments.length})
            </CardTitle>
            {averageRating && (
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="font-medium">{averageRating}</span>
                <span className="text-sm text-muted-foreground">
                  ({comments.filter(c => c.rating && c.is_approved).length} voti)
                </span>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Form per nuovo commento */}
          {user && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-3">
                  <Textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder={`Scrivi un commento su ${comicTitle}...`}
                    className="min-h-[100px]"
                  />
                </div>
                <div className="space-y-3">
                  <Select value={newRating} onValueChange={setNewRating}>
                    <SelectTrigger>
                      <SelectValue placeholder="Voto (opzionale)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">Nessun voto</SelectItem>
                      <SelectItem value="1">⭐ 1 stella</SelectItem>
                      <SelectItem value="2">⭐ 2 stelle</SelectItem>
                      <SelectItem value="3">⭐ 3 stelle</SelectItem>
                      <SelectItem value="4">⭐ 4 stelle</SelectItem>
                      <SelectItem value="5">⭐ 5 stelle</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button 
                    type="submit" 
                    disabled={submitting || !newComment.trim()}
                    className="w-full"
                  >
                    {submitting ? 'Pubblicazione...' : 'Pubblica'}
                  </Button>
                </div>
              </div>
            </form>
          )}

          {!user && (
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-muted-foreground">
                Devi effettuare il <a href="/auth" className="text-primary hover:underline">login</a> per commentare
              </p>
            </div>
          )}

          {/* Lista commenti */}
          <div className="space-y-4">
            {comments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Nessun commento ancora. Sii il primo a commentare!</p>
              </div>
            ) : (
              comments.map((comment) => (
                <Card key={comment.id} className={cn(
                  'relative',
                  !comment.is_approved && 'border-yellow-200 bg-yellow-50/50'
                )}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {comment.user_email?.charAt(0).toUpperCase() || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">
                            {comment.user_id === user?.id ? 'Tu' : `Utente ${comment.user_id.slice(-4)}`}
                          </span>
                          
                          {comment.rating && (
                            <div className="flex items-center gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={cn(
                                    'h-3 w-3',
                                    i < comment.rating! 
                                      ? 'fill-yellow-400 text-yellow-400' 
                                      : 'text-gray-300'
                                  )}
                                />
                              ))}
                            </div>
                          )}
                          
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(comment.created_at), { 
                              addSuffix: true, 
                              locale: it 
                            })}
                          </span>

                          {!comment.is_approved && (
                            <Badge variant="outline" className="text-xs">
                              In attesa di approvazione
                            </Badge>
                          )}
                        </div>

                        {editingId === comment.id ? (
                          <div className="space-y-3">
                            <Textarea
                              value={editContent}
                              onChange={(e) => setEditContent(e.target.value)}
                              className="min-h-[80px]"
                            />
                            <div className="flex items-center gap-2">
                              <Select value={editRating} onValueChange={setEditRating}>
                                <SelectTrigger className="w-32">
                                  <SelectValue placeholder="Voto" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="0">Nessun voto</SelectItem>
                                  <SelectItem value="1">⭐ 1</SelectItem>
                                  <SelectItem value="2">⭐ 2</SelectItem>
                                  <SelectItem value="3">⭐ 3</SelectItem>
                                  <SelectItem value="4">⭐ 4</SelectItem>
                                  <SelectItem value="5">⭐ 5</SelectItem>
                                </SelectContent>
                              </Select>
                              <Button
                                size="sm"
                                onClick={() => handleEditSubmit(comment.id)}
                                disabled={!editContent.trim()}
                              >
                                Salva
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setEditingId(null)}
                              >
                                Annulla
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="text-sm">
                            {comment.content}
                          </div>
                        )}

                        {/* Azioni per l'utente proprietario del commento */}
                        {comment.user_id === user?.id && editingId !== comment.id && (
                          <div className="flex items-center gap-2 pt-2">
                            {!comment.is_approved && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleEdit(comment)}
                              >
                                <Edit className="h-3 w-3 mr-1" />
                                Modifica
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDelete(comment.id)}
                            >
                              <Trash2 className="h-3 w-3 mr-1" />
                              Elimina
                            </Button>
                          </div>
                        )}

                        {/* Azioni per admin */}
                        {isAdmin && !comment.is_approved && (
                          <div className="flex items-center gap-2 pt-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => approveComment(comment.id)}
                            >
                              <Check className="h-3 w-3 mr-1" />
                              Approva
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDelete(comment.id)}
                            >
                              <X className="h-3 w-3 mr-1" />
                              Rifiuta
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}