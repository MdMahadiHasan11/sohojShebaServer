import { Request } from "express";
import { Specialties } from "@prisma/client";
import { fileUploader } from "../../helper/fileUploader";
import { paginationHelper } from "../../helper/paginationHelper";
import db from "../../../core/lib/prisma";
import { IPaginationOptions } from "../../../core/types/pagination";


const inserIntoDB = async (req: Request) => {

    const file = req.file;

    if (file) {
        const uploadToCloudinary = await fileUploader.uploadToCloudinary(file);
        req.body.icon = uploadToCloudinary?.secure_url;
    }

    const result = await db.prisma.specialties.create({
        data: req.body
    });

    return result;
};

const getAllFromDB = async (options: IPaginationOptions) => {
    const { limit, page, skip } = paginationHelper.calculatePagination(options);

    const result = await db.prisma.specialties.findMany({
        skip,
        take: limit,
        orderBy:
            options.sortBy && options.sortOrder
                ? { [options.sortBy]: options.sortOrder }
                : { createdAt: "desc" },
    });

    const total = await db.prisma.specialties.count();

    return {
        meta: {
            total,
            page,
            limit,
        },
        data: result,
    };
};

const deleteFromDB = async (id: string): Promise<Specialties> => {
    const result = await db.prisma.specialties.delete({
        where: {
            id,
        },
    });
    return result;
};

export const SpecialtiesService = {
    inserIntoDB,
    getAllFromDB,
    deleteFromDB
}