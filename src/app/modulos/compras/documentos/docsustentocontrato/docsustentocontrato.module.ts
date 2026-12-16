import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
import { DocsCargaTransaccionModule } from '@cima/modulos/documentos/util/docscargatransaccion/docsCargaTransaccion.module';
import { DocSustentoContratoComponent } from './componentes/docsustentocontrato.component';
import { DocSustentoContratoRoutingModule } from './docsustentocontrato.routing';
import { LovProveedorComponent } from '@cima/modulos/proveedores/lov/proveedor/componentes/lov.proveedor.component';


@NgModule({
    imports: [SharedModule, DocSustentoContratoRoutingModule, FileUploadModule, DocsCargaTransaccionModule, LovProveedorComponent],
    declarations: [DocSustentoContratoComponent]
})
export class DocSustentoContratoModule { }
