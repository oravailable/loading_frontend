/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export interface Credentials {
  /** @example "containership_creator" */
  login: string;
  /**
   * @format password
   * @minLength 8
   * @maxLength 72
   * @example "Choose-A-Password-2026"
   */
  password: string;
}

export interface Registration {
  /**
   * @minLength 3
   * @maxLength 50
   * @pattern ^[a-z0-9_.-]+$
   * @example "containership_creator"
   */
  login?: string;
  /**
   * @format password
   * @minLength 8
   * @maxLength 72
   * @example "Choose-A-Password-2026"
   */
  password: string;
  /** @example "Александр" */
  name?: string;
}

export interface Publication {
  /**
   * @maxLength 500
   * @example "Контейнеровоз для международных морских перевозок."
   */
  short_description: string;
  /**
   * @min 1
   * @max 100000
   * @example 18000
   */
  capacity: number;
  /**
   * @min 0.01
   * @max 30
   * @example 14.5
   */
  draft: number;
  /**
   * Тип контейнеровоза. Необязательное поле.
   * @maxLength 80
   * @example "Post-Panamax"
   */
  ship_type?: string;
}

export interface Like {
  /** @example 1 */
  liked: 0 | 1;
}

export interface Containership {
  id: number;
  name: string;
  short_description?: string;
  capacity: number;
  draft: number;
  image_url: string;
  video_url: string;
  creator_id?: number;
  status: string;
  /**
   * Тип контейнеровоза. Необязательное поле.
   * @maxLength 80
   * @example "Post-Panamax"
   */
  ship_type?: string;
  like_count?: number;
  is_creator?: 0 | 1;
  formed_at?: string | null;
}

export interface Error {
  error?: string;
}

export interface Token {
  data?: {
    access_token?: string;
    /** @example "Bearer" */
    token_type?: string;
    /** @example 3600 */
    expires_in?: number;
    user?: object;
  };
}

export interface ContainershipsFeed {
  containership: Containership | null;
  is_liked: 0 | 1;
  like_count: number;
  has_next: boolean;
}

import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  HeadersDefaults,
  ResponseType,
} from "axios";
import axios from "axios";

export type QueryParamsType = Record<string | number, any>;

export interface FullRequestParams
  extends Omit<AxiosRequestConfig, "data" | "params" | "url" | "responseType"> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean;
  /** request path */
  path: string;
  /** content type of request body */
  type?: ContentType;
  /** query params */
  query?: QueryParamsType;
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseType;
  /** request body */
  body?: unknown;
}

export type RequestParams = Omit<
  FullRequestParams,
  "body" | "method" | "query" | "path"
>;

export interface ApiConfig<SecurityDataType = unknown>
  extends Omit<AxiosRequestConfig, "data" | "cancelToken"> {
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<AxiosRequestConfig | void> | AxiosRequestConfig | void;
  secure?: boolean;
  format?: ResponseType;
}

export enum ContentType {
  Json = "application/json",
  JsonApi = "application/vnd.api+json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public instance: AxiosInstance;
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"];
  private secure?: boolean;
  private format?: ResponseType;

  constructor({
    securityWorker,
    secure,
    format,
    ...axiosConfig
  }: ApiConfig<SecurityDataType> = {}) {
    this.instance = axios.create({
      ...axiosConfig,
      baseURL: axiosConfig.baseURL || "/",
    });
    this.secure = secure;
    this.format = format;
    this.securityWorker = securityWorker;
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected mergeRequestParams(
    params1: AxiosRequestConfig,
    params2?: AxiosRequestConfig,
  ): AxiosRequestConfig {
    const method = params1.method || (params2 && params2.method);

    return {
      ...this.instance.defaults,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...((method &&
          this.instance.defaults.headers[
            method.toLowerCase() as keyof HeadersDefaults
          ]) ||
          {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected stringifyFormItem(formItem: unknown) {
    if (typeof formItem === "object" && formItem !== null) {
      return JSON.stringify(formItem);
    } else {
      return `${formItem}`;
    }
  }

  protected createFormData(input: Record<string, unknown>): FormData {
    if (input instanceof FormData) {
      return input;
    }
    return Object.keys(input || {}).reduce((formData, key) => {
      const property = input[key];
      const propertyContent: any[] =
        property instanceof Array ? property : [property];

      for (const formItem of propertyContent) {
        const isFileType = formItem instanceof Blob || formItem instanceof File;
        formData.append(
          key,
          isFileType ? formItem : this.stringifyFormItem(formItem),
        );
      }

      return formData;
    }, new FormData());
  }

  public request = async <T = any, _E = any>({
    secure,
    path,
    type,
    query,
    format,
    body,
    ...params
  }: FullRequestParams): Promise<AxiosResponse<T>> => {
    const secureParams =
      ((typeof secure === "boolean" ? secure : this.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const responseFormat = format || this.format || undefined;

    if (
      type === ContentType.FormData &&
      body &&
      body !== null &&
      typeof body === "object"
    ) {
      body = this.createFormData(body as Record<string, unknown>);
    }

    if (
      type === ContentType.Text &&
      body &&
      body !== null &&
      typeof body !== "string"
    ) {
      body = JSON.stringify(body);
    }

    return this.instance.request({
      ...requestParams,
      headers: {
        ...(requestParams.headers || {}),
        ...(type ? { "Content-Type": type } : {}),
      },
      params: query,
      responseType: responseFormat,
      data: body,
      url: path,
    });
  };
}

/**
 * @title containership API
 * @version 1.0.0
 * @baseUrl /
 *
 * Go + Gin + PostgreSQL + MinIO. JWT HS256, blacklist в Redis. Список и лента общедоступны даже при ошибочном токене. Запись и личный черновик требуют JWT. Сначала зарегистрируйтесь, выполните вход и вставьте access_token в Authorize. Срок JWT — 1 час.
 */
export class ContainershipsApi<
  SecurityDataType extends unknown,
> extends HttpClient<SecurityDataType> {
  api = {
    /**
 * No description
 *
 * @tags Контейнеровозы
 * @name ListContainerships
 * @summary Опубликованные контейнеровозы — доступно гостю
 * @request GET:/api/containerships
 * @response `200` `{
    data: (Containership)[],

}` Успешный ответ в оболочке data
 * @response `400` `Error` Неверные параметры
 * @response `500` `Error` Ошибка сервера
 */
    listContainerships: (
      query?: {
        /**
         * Нижняя граница вместимости TEU
         * @min 0
         * @max 100000
         */
        minCapacity?: number;
        /**
         * Верхняя граница вместимости TEU
         * @min 0
         * @max 100000
         */
        maxCapacity?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<
        {
          data: Containership[];
        },
        Error
      >({
        path: `/api/containerships`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
 * @description Первый этап добавления: название и два файла. Тип, описание, вместимость и осадка вводятся после создания черновика при публикации. Лишние поля на первом этапе возвращают 400.
 *
 * @tags Контейнеровозы
 * @name CreateContainerships
 * @summary Создать черновик с фото и видео
 * @request POST:/api/containerships
 * @secure
 * @response `201` `{
    data: Containership,

}` Успешный ответ в оболочке data
 * @response `400` `Error` Неверные параметры
 * @response `401` `Error` Нет, истёк, подделан или отозван JWT
 * @response `403` `Error` Нет прав на операцию
 * @response `409` `Error` У создателя уже есть черновик
 * @response `500` `Error` Ошибка сервера
 * @response `503` `Error` Redis недоступен
 */
    createContainerships: (
      data: {
        /** @maxLength 150 */
        name: string;
        /**
         * JPEG, PNG или WebP до 50 МБ
         * @format binary
         */
        image: File;
        /**
         * MP4, WebM или MOV до 50 МБ
         * @format binary
         */
        video: File;
      },
      params: RequestParams = {},
    ) =>
      this.request<
        {
          data: Containership;
        },
        Error
      >({
        path: `/api/containerships`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.FormData,
        format: "json",
        ...params,
      }),

    /**
 * @description Циклическая лента: при next=true после последнего опубликованного контейнеровоза возвращается первый в выбранном диапазоне вместимости. При одном результате возвращается та же карточка. При пустой выборке containership=null и has_next=false.
 *
 * @tags Контейнеровозы
 * @name FeedContainerships
 * @summary Лента без ID, по ID и следующая карточка
 * @request GET:/api/containerships/feed
 * @response `200` `{
    data: ContainershipsFeed,

}` Успешный ответ в оболочке data
 * @response `400` `Error` Неверные параметры
 * @response `500` `Error` Ошибка сервера
 */
    feedContainerships: (
      query?: {
        /**
         * Нижняя граница вместимости TEU
         * @min 0
         * @max 100000
         */
        minCapacity?: number;
        /**
         * Верхняя граница вместимости TEU
         * @min 0
         * @max 100000
         */
        maxCapacity?: number;
        /** @min 1 */
        id?: number;
        /** @default false */
        next?: boolean;
      },
      params: RequestParams = {},
    ) =>
      this.request<
        {
          data: ContainershipsFeed;
        },
        Error
      >({
        path: `/api/containerships/feed`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
 * No description
 *
 * @tags Контейнеровозы
 * @name DraftContainerships
 * @summary Черновик вошедшего создателя
 * @request GET:/api/containerships/draft
 * @secure
 * @response `200` `{
    data: (Containership | null),

}` Успешный ответ в оболочке data
 * @response `400` `Error` Неверные параметры
 * @response `401` `Error` Нет, истёк, подделан или отозван JWT
 * @response `403` `Error` Нет прав на операцию
 * @response `500` `Error` Ошибка сервера
 * @response `503` `Error` Redis недоступен
 */
    draftContainerships: (params: RequestParams = {}) =>
      this.request<
        {
          data: Containership | null;
        },
        Error
      >({
        path: `/api/containerships/draft`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
 * No description
 *
 * @tags Контейнеровозы
 * @name PublishContainerships
 * @summary Опубликовать собственный черновик
 * @request PUT:/api/containerships/publish
 * @secure
 * @response `200` `{
    data: Containership,

}` Успешный ответ в оболочке data
 * @response `400` `Error` Неверные параметры
 * @response `401` `Error` Нет, истёк, подделан или отозван JWT
 * @response `403` `Error` Нет прав на операцию
 * @response `404` `Error` Собственного черновика нет
 * @response `500` `Error` Ошибка сервера
 * @response `503` `Error` Redis недоступен
 */
    publishContainerships: (data: Publication, params: RequestParams = {}) =>
      this.request<
        {
          data: Containership;
        },
        Error
      >({
        path: `/api/containerships/publish`,
        method: "PUT",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
 * No description
 *
 * @tags Контейнеровозы
 * @name DeleteContainerships
 * @summary Удалить собственный опубликованный контейнеровоз
 * @request DELETE:/api/containerships/{id}
 * @secure
 * @response `200` `{
    data: {
    deleted?: boolean,
    id?: number,

},

}` Успешный ответ в оболочке data
 * @response `400` `Error` Неверные параметры
 * @response `401` `Error` Нет, истёк, подделан или отозван JWT
 * @response `403` `Error` Нет прав на операцию
 * @response `404` `Error` Своя опубликованная карточка не найдена
 * @response `500` `Error` Ошибка сервера
 * @response `503` `Error` Redis недоступен
 */
    deleteContainerships: (id: number, params: RequestParams = {}) =>
      this.request<
        {
          data: {
            deleted?: boolean;
            id?: number;
          };
        },
        Error
      >({
        path: `/api/containerships/${id}`,
        method: "DELETE",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
 * No description
 *
 * @tags Контейнеровозы
 * @name LikeContainerships
 * @summary Поставить или убрать свой лайк
 * @request POST:/api/containerships/{id}/like
 * @secure
 * @response `200` `{
    data: {
    id?: number,
    is_liked?: 0 | 1,
    liked?: 0 | 1,
    like_count?: number,

},

}` Успешный ответ в оболочке data
 * @response `400` `Error` Неверные параметры
 * @response `401` `Error` Нет, истёк, подделан или отозван JWT
 * @response `403` `Error` Нет прав на операцию
 * @response `500` `Error` Ошибка сервера
 * @response `503` `Error` Redis недоступен
 */
    likeContainerships: (id: number, data: Like, params: RequestParams = {}) =>
      this.request<
        {
          data: {
            id?: number;
            is_liked?: 0 | 1;
            liked?: 0 | 1;
            like_count?: number;
          };
        },
        Error
      >({
        path: `/api/containerships/${id}/like`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),
  };
}
