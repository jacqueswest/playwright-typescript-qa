type APIRequestContext =
  import("@playwright/test").APIRequestContext;

type APIResponse =
  import("@playwright/test").APIResponse;

interface PostPayload {
  userId: number;
  title: string;
  body: string;
}

interface Post extends PostPayload {
  id: number;
}

class PostsApi {
  private readonly baseUrl =
    "https://jsonplaceholder.typicode.com";

  constructor(
    private readonly request: APIRequestContext
  ) {}

  async getPost(id: number): Promise<APIResponse> {
    return this.request.get(`${this.baseUrl}/posts/${id}`);
  }

  async getAllPosts(): Promise<APIResponse> {
    return this.request.get(`${this.baseUrl}/posts`);
  }

  async createPost(data: PostPayload): Promise<APIResponse> {
    return this.request.post(`${this.baseUrl}/posts`, {
      data,
    });
  }

  async updatePost(
    id: number,
    data: PostPayload
  ): Promise<APIResponse> {
    return this.request.put(`${this.baseUrl}/posts/${id}`, {
      data,
    });
  }

  async patchPost(
    id: number,
    data: Partial<PostPayload>
  ): Promise<APIResponse> {
    return this.request.patch(`${this.baseUrl}/posts/${id}`, {
      data,
    });
  }

  async deletePost(id: number): Promise<APIResponse> {
    return this.request.delete(`${this.baseUrl}/posts/${id}`);
  }
}

export = { PostsApi };