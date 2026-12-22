import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model, Types } from 'mongoose';
import { User, UserDocument } from '../users/schemas/user.schema';
import { AssignParticipantsDto } from './dto/assign-participants.dto';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskProgressDto } from './dto/update-task-progress.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskPriority } from './enums/task-priority.enum';
import { TaskStatus } from './enums/task-status.enum';
import { Task, TaskDocument } from './schemas/task.schema';

@Injectable()
export class TasksService {
  private readonly populateOptions = [
    { path: 'createdBy', select: 'name email avatarUrl' },
    { path: 'participants', select: 'name email avatarUrl' },
  ];

  constructor(
    @InjectModel(Task.name) private readonly taskModel: Model<TaskDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async create(createTaskDto: CreateTaskDto) {
    const startDate = createTaskDto.startDate
      ? new Date(createTaskDto.startDate)
      : null;
    const endDate = createTaskDto.endDate
      ? new Date(createTaskDto.endDate)
      : null;

    this.validateDateRange(startDate, endDate);

    const [createdById] = await this.ensureUsersExist([createTaskDto.createdBy]);
    const participantIds = createTaskDto.participants
      ? await this.ensureUsersExist(createTaskDto.participants)
      : [];

    const createdTask = new this.taskModel({
      title: createTaskDto.title,
      description: createTaskDto.description,
      status: createTaskDto.status,
      priority: createTaskDto.priority,
      progress: createTaskDto.progress,
      startDate,
      endDate,
      createdBy: createdById,
      participants: participantIds,
    });

    const savedTask = await createdTask.save();
    return savedTask.populate(this.populateOptions);
  }

  async findAll() {
    return this.taskModel
      .find()
      .sort({ createdAt: -1 })
      .populate(this.populateOptions)
      .exec();
  }

  async findOne(id: string) {
    this.validateObjectId(id);

    const task = await this.taskModel
      .findById(id)
      .populate(this.populateOptions)
      .exec();

    if (!task) {
      throw new NotFoundException(`Tarefa com id "${id}" não encontrada.`);
    }

    return task;
  }

  async update(id: string, updateTaskDto: UpdateTaskDto) {
    this.validateObjectId(id);

    const existingTask = await this.taskModel.findById(id).exec();
    if (!existingTask) {
      throw new NotFoundException(`Tarefa com id "${id}" não encontrada.`);
    }

    const nextStartDate =
      updateTaskDto.startDate !== undefined
        ? new Date(updateTaskDto.startDate)
        : existingTask.startDate;
    const nextEndDate =
      updateTaskDto.endDate !== undefined
        ? new Date(updateTaskDto.endDate)
        : existingTask.endDate;

    this.validateDateRange(nextStartDate, nextEndDate);

    const updateData: Partial<{
      title: string;
      description: string;
      status: TaskStatus;
      priority: TaskPriority;
      progress: number;
      startDate: Date | null;
      endDate: Date | null;
      participants: Types.ObjectId[];
    }> = {};

    if (updateTaskDto.title !== undefined) updateData.title = updateTaskDto.title;
    if (updateTaskDto.description !== undefined) {
      updateData.description = updateTaskDto.description;
    }
    if (updateTaskDto.status !== undefined) updateData.status = updateTaskDto.status;
    if (updateTaskDto.priority !== undefined) {
      updateData.priority = updateTaskDto.priority;
    }
    if (updateTaskDto.progress !== undefined) {
      updateData.progress = updateTaskDto.progress;
    }
    if (updateTaskDto.startDate !== undefined) {
      updateData.startDate = new Date(updateTaskDto.startDate);
    }
    if (updateTaskDto.endDate !== undefined) {
      updateData.endDate = new Date(updateTaskDto.endDate);
    }
    if (updateTaskDto.participants !== undefined) {
      updateData.participants = await this.ensureUsersExist(
        updateTaskDto.participants,
      );
    }

    const updatedTask = await this.taskModel
      .findByIdAndUpdate(id, updateData, {
        returnDocument: 'after',
        runValidators: true,
      })
      .populate(this.populateOptions)
      .exec();

    if (!updatedTask) {
      throw new NotFoundException(`Tarefa com id "${id}" não encontrada.`);
    }

    return updatedTask;
  }

  async updateStatus(id: string, dto: UpdateTaskStatusDto) {
    this.validateObjectId(id);

    const updatedTask = await this.taskModel
      .findByIdAndUpdate(
        id,
        { status: dto.status },
        { returnDocument: 'after', runValidators: true },
      )
      .populate(this.populateOptions)
      .exec();

    if (!updatedTask) {
      throw new NotFoundException(`Tarefa com id "${id}" não encontrada.`);
    }

    return updatedTask;
  }

  async updateProgress(id: string, dto: UpdateTaskProgressDto) {
    this.validateObjectId(id);

    const updatedTask = await this.taskModel
      .findByIdAndUpdate(
        id,
        { progress: dto.progress },
        { returnDocument: 'after', runValidators: true },
      )
      .populate(this.populateOptions)
      .exec();

    if (!updatedTask) {
      throw new NotFoundException(`Tarefa com id "${id}" não encontrada.`);
    }

    return updatedTask;
  }

  async assignParticipants(id: string, dto: AssignParticipantsDto) {
    this.validateObjectId(id);
    const participantIds = await this.ensureUsersExist(dto.participantIds);

    const updatedTask = await this.taskModel
      .findByIdAndUpdate(
        id,
        { $addToSet: { participants: { $each: participantIds } } },
        { returnDocument: 'after', runValidators: true },
      )
      .populate(this.populateOptions)
      .exec();

    if (!updatedTask) {
      throw new NotFoundException(`Tarefa com id "${id}" não encontrada.`);
    }

    return updatedTask;
  }

  async removeParticipant(id: string, userId: string) {
    this.validateObjectId(id);
    this.validateObjectId(userId, 'ID de usuário');

    const updatedTask = await this.taskModel
      .findByIdAndUpdate(
        id,
        { $pull: { participants: new Types.ObjectId(userId) } },
        { returnDocument: 'after' },
      )
      .populate(this.populateOptions)
      .exec();

    if (!updatedTask) {
      throw new NotFoundException(`Tarefa com id "${id}" não encontrada.`);
    }

    return updatedTask;
  }

  async remove(id: string) {
    this.validateObjectId(id);

    const deletedTask = await this.taskModel.findByIdAndDelete(id).exec();
    if (!deletedTask) {
      throw new NotFoundException(`Tarefa com id "${id}" não encontrada.`);
    }

    return {
      message: 'Tarefa removida com sucesso.',
      id: deletedTask._id,
    };
  }

  private validateObjectId(id: string, label = 'ID'): void {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`${label} inválido: "${id}".`);
    }
  }

  private validateDateRange(
    startDate?: Date | null,
    endDate?: Date | null,
  ): void {
    if (startDate && endDate && endDate.getTime() < startDate.getTime()) {
      throw new BadRequestException(
        'A data de término não pode ser anterior à data de início.',
      );
    }
  }

  private async ensureUsersExist(userIds: string[]): Promise<Types.ObjectId[]> {
    const uniqueIds = [...new Set(userIds)];
    if (uniqueIds.length === 0) return [];

    for (const id of uniqueIds) {
      this.validateObjectId(id, 'ID de usuário');
    }

    const objectIds = uniqueIds.map((id) => new Types.ObjectId(id));
    const existingCount = await this.userModel
      .countDocuments({ _id: { $in: objectIds } })
      .exec();

    if (existingCount !== objectIds.length) {
      throw new NotFoundException(
        'Um ou mais usuários informados não foram encontrados.',
      );
    }

    return objectIds;
  }
}