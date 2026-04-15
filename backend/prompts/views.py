import json
import redis
from django.conf import settings
from django.http import JsonResponse
from django.views import View
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from .models import Prompt
import os

r = redis.Redis(host=os.environ.get('REDIS_HOST', 'redis'), port=6379, db=0)

@method_decorator(csrf_exempt, name='dispatch')
class PromptListView(View):
    def get(self, request):
        prompts = Prompt.objects.all().order_by('-created_at')
        data = [
            {
                'id': str(p.id),
                'title': p.title,
                'complexity': p.complexity,
                'created_at': p.created_at.isoformat()
            } for p in prompts
        ]
        return JsonResponse(data, safe=False)

    def post(self, request):
        try:
            data = json.loads(request.body)
            title = data.get('title', '')
            content = data.get('content', '')
            complexity = data.get('complexity')

            if len(title) < 3:
                return JsonResponse({'error': 'Title must be at least 3 characters'}, status=400)
            if len(content) < 20:
                return JsonResponse({'error': 'Content must be at least 20 characters'}, status=400)
            if complexity is None or not (1 <= int(complexity) <= 10):
                return JsonResponse({'error': 'Complexity must be between 1 and 10'}, status=400)

            prompt = Prompt.objects.create(
                title=title, content=content, complexity=int(complexity)
            )

            # Initialize view count
            try:
                r.set(f'prompt:{str(prompt.id)}:views', 0)
            except redis.RedisError:
                pass

            return JsonResponse({
                'id': str(prompt.id),
                'title': prompt.title,
                'complexity': prompt.complexity,
                'created_at': prompt.created_at.isoformat()
            }, status=201)

        except (json.JSONDecodeError, ValueError):
            return JsonResponse({'error': 'Invalid payload'}, status=400)

class PromptDetailView(View):
    def get(self, request, pk):
        try:
            prompt = Prompt.objects.get(pk=pk)
            # Increment view directly in Redis
            r.incr(f'prompt:{str(prompt.id)}:views')
            view_count = int(r.get(f'prompt:{str(prompt.id)}:views') or 0)

            return JsonResponse({
                'id': str(prompt.id),
                'title': prompt.title,
                'content': prompt.content,
                'complexity': prompt.complexity,
                'view_count': view_count,
            })
        except Prompt.DoesNotExist:
            return JsonResponse({'error': 'Prompt not found'}, status=404)
        except redis.RedisError:
            return JsonResponse({
                'id': str(prompt.id),
                'title': prompt.title,
                'content': prompt.content,
                'complexity': prompt.complexity,
                'view_count': 0,
            })
