import { Types } from "mongoose";
import { JournalArticle } from "../db/models/mongo/journal";

export function pushComment(
    articleId: Types.ObjectId | string,
    comment: unknown
) {
    return JournalArticle.updateOne(
        { _id: articleId },
        { $push: { comments: comment }, $inc: { commentCount: 1 } }
    ).exec();
}

export function pullComment(
    articleId: Types.ObjectId | string,
    commentId: Types.ObjectId | string
) {
    return JournalArticle.updateOne(
        { _id: articleId },
        { $pull: { comments: { _id: commentId } }, $inc: { commentCount: -1 } },

        [
            { $set: {
                    comments: {
                        $filter: {
                            input: "$comments",
                            as: "c",
                            cond: { $ne: ["$$c._id", new Types.ObjectId(commentId)] }
                        }
                    }
                } },
            { $set: { commentCount: { $size: "$comments" } } }
        ]

    ).exec();
}

