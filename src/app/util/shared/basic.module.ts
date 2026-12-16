import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { ButtonModule } from 'primeng/button';
import { InputMaskModule } from 'primeng/inputmask';
import { DialogModule } from 'primeng/dialog';
import { CheckboxModule } from 'primeng/checkbox';
import { RadioButtonModule } from 'primeng/radiobutton';
import { TableModule } from 'primeng/table';
import { StepsModule } from 'primeng/steps';
import { SidebarModule } from 'primeng/sidebar';
import { FileUploadModule } from 'primeng/fileupload';

import { TabViewModule } from 'primeng/tabview';
import { FieldsetModule } from 'primeng/fieldset';
import { TooltipModule } from 'primeng/tooltip';
import { SelectButtonModule } from 'primeng/selectbutton';
import { InputSwitchModule } from 'primeng/inputswitch';
import { InputNumberModule } from 'primeng/inputnumber';
import { MultiSelectModule } from 'primeng/multiselect';
import { MenuModule } from 'primeng/menu';

import { ToastModule } from 'primeng/toast';
import { DividerModule } from 'primeng/divider';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { MessageModule } from 'primeng/message';
import { SelectModule } from 'primeng/select';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { FloatLabelModule } from 'primeng/floatlabel';
import { DatePickerModule } from 'primeng/datepicker';
import { CimaLibDirectivasModule } from '@cima/libreria/directivas/cima-lib-directivas.module';

@NgModule({
    imports: [CommonModule, FormsModule, CimaLibDirectivasModule, ToastModule],
    declarations: [],
    exports: [BreadcrumbModule, CommonModule, FormsModule, InputTextModule, TextareaModule, ButtonModule, InputMaskModule, TableModule, DialogModule,
        FieldsetModule, SelectModule, CheckboxModule, RadioButtonModule, TabViewModule, TooltipModule, StepsModule,
        SidebarModule, SelectButtonModule, InputSwitchModule, CimaLibDirectivasModule, InputNumberModule, MultiSelectModule, MenuModule,
        ToastModule, FileUploadModule, DividerModule, IconFieldModule, InputIconModule, MessageModule, InputGroupModule, InputGroupAddonModule, FloatLabelModule,
        DatePickerModule
    ]
})
export class BasicModule { }
