import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UploadedFile,
  UseInterceptors,
  UsePipes,
} from '@nestjs/common'
import { UserService } from './user.service'
import { UserDto, UserUpdateDto, UserFilterDto } from './dto/user.dto'
import { JoiValidationPipe } from '../core/pipes/validation/validation.pipe'
import { userValidationSchema } from './user.validation'
import { ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger'
// import { Roles } from '../core/decorators/role.decorator'
// import { Role } from '../core/utils/roles'
import { Public } from '../core/decorators/public.decorator'
import { FileInterceptor } from '@nestjs/platform-express'
import { extname } from 'path'
import { diskStorage } from 'multer'

@ApiTags('user')
@Controller('api/v1/user')
export class UserController {
  constructor(private userService: UserService) {}

  @Get('/')
  getAllUsers(@Query() filter: UserFilterDto) {
    const paginationFilter = { ...filter }
    return this.userService.findAllUsers(paginationFilter)
  }

  @Get('/:id')
  getUserById(@Param('id') id: number) {
    return this.userService.findUserById(id)
  }

  @Public()
  @Post('/')
  // @UsePipes(new JoiValidationPipe(userValidationSchema))
  // addUser(@Body() user: UserDto) {
  //   return this.userService.addUser(user)
  // }
  @UseInterceptors(
    FileInterceptor('profile_image', {
      storage: diskStorage({
        destination: './uploads/profiles',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9)
          const ext = extname(file.originalname)
          cb(null, `profile-${uniqueSuffix}${ext}`)
        },
      }),
      fileFilter: (req, file, cb) => {
        if (file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
          cb(null, true)
        } else {
          cb(new Error('Only image files are allowed!'), false)
        }
      },
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
      },
    })
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'User data with optional profile image',
    type: 'multipart/form-data',
    schema: {
      type: 'object',
      properties: {
        profile_image: {
          type: 'string',
          format: 'binary',
          description: 'Profile image file',
          nullable: true,
        },
        // Include other fields from UserDto
        first_name: { type: 'string' },
        last_name: { type: 'string' },
        email: { type: 'string' },
        password: { type: 'string' },
        business_name: { type: 'string' },
        user_type: { type: 'string' },
        street: { type: 'string' },
        house_number: { type: 'string' },
        zip_code: { type: 'string' },
        state: { type: 'string' },
        country: { type: 'string' },
        address: { type: 'string' },
        company_reg_number: { type: 'string' },
        tax_number: { type: 'string' },
        affiliate_code: { type: 'string' },
        iban: { type: 'string' },
        coupon_code: { type: 'string' },
        ip_address1: { type: 'string' },
        ip_address2: { type: 'string' },
        ip_address3: { type: 'string' },
        revenue: { type: 'string' },
      },
    },
  })
  @UsePipes(new JoiValidationPipe(userValidationSchema))
  addUser(@Body() user: UserDto, @UploadedFile() profileImage: Express.Multer.File) {
    return this.userService.addUser(user, profileImage)
  }

  // @Put('/:id')
  // @UsePipes(new JoiValidationPipe(userValidationSchema))
  // updateUser(@Body() user: UserUpdateDto, @Param('id') id: number) {
  //   return this.userService.updateUser(user, id)
  // }
  @UseInterceptors(
    FileInterceptor('profile_image', {
      storage: diskStorage({
        destination: './uploads/profiles',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9)
          const ext = extname(file.originalname)
          cb(null, `profile-${uniqueSuffix}${ext}`)
        },
      }),
      fileFilter: (req, file, cb) => {
        if (file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
          cb(null, true)
        } else {
          cb(new Error('Only image files are allowed!'), false)
        }
      },
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
      },
    })
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Update user data with optional profile image',
    type: 'multipart/form-data',
    schema: {
      type: 'object',
      properties: {
        profile_image: {
          type: 'string',
          format: 'binary',
          description: 'Profile image file',
          nullable: true,
        },
        first_name: { type: 'string' },
        last_name: { type: 'string' },
        email: { type: 'string' },
        password: { type: 'string' },
        business_name: { type: 'string' },
        user_type: { type: 'string' },
        street: { type: 'string' },
        house_number: { type: 'string' },
        zip_code: { type: 'string' },
        state: { type: 'string' },
        country: { type: 'string' },
        address: { type: 'string' },
        company_reg_number: { type: 'string' },
        tax_number: { type: 'string' },
        affiliate_code: { type: 'string' },
        iban: { type: 'string' },
        coupon_code: { type: 'string' },
        ip_address1: { type: 'string' },
        ip_address2: { type: 'string' },
        ip_address3: { type: 'string' },
        revenue: { type: 'number' },
      },
    },
  })
  @Put('/:id')
  @UsePipes(new JoiValidationPipe(userValidationSchema))
  updateUser(@Body() user: UserUpdateDto, @Param('id') id: number, @UploadedFile() profileImage: Express.Multer.File) {
    return this.userService.updateUser(user, id, profileImage)
  }

  /*   @Get('search')
  searchUsers(@Query('name') name: string) {
    return `Searching for users with name: ${name}`
  } */

  // @Roles(Role.admin)
  @Delete('delete/:id')
  deleteUser(@Param('id') id: number) {
    return this.userService.deleteUser(Number(id))
  }
}
