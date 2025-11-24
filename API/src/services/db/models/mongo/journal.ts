import {
    Schema,
    model,
    Types,
    Document,
} from "mongoose";

export interface CommentSubdoc extends Types.Subdocument {
    _id: Types.ObjectId;
    authorId: string;
    content: string;
    status: "published" | "hidden";
    createdAt: Date;
    updatedAt: Date;
}

const CommentSubSchema = new Schema<CommentSubdoc>(
    {
        authorId: { type: String, required: true },
        content: { type: String, required: true, maxlength: 3000 },
        status: { type: String, enum: ["published", "hidden"], default: "published" },
        createdAt: { type: Date, default: Date.now },
        updatedAt: { type: Date, default: Date.now },
    },
    { _id: true }
);

export interface ArticleDoc extends Document {
    title: string;
    content: string;
    image: string;
    authorId: string;
    status: "published" | "hidden";

    comments: Types.DocumentArray<CommentSubdoc>;
    commentCount: number;
}

const ArticleSchema = new Schema<ArticleDoc>(
    {
        title: { type: String, required: true, trim: true, maxlength: 120 },
        content: { type: String, required: true, maxlength: 10_000 },
        image: String,
        authorId: { type: String, required: true },
        status: { type: String, enum: ["published", "hidden"], default: "published" },

        comments: [CommentSubSchema],
        commentCount: { type: Number, default: 0 },
    },
    { timestamps: true }
);

export const JournalArticle = model<ArticleDoc>("JournalArticle", ArticleSchema);
