import { OnInit, Component, ViewChild, ElementRef } from '@angular/core';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { FileUpload } from 'primeng/fileupload';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { BitInsertarZimaComponent } from './bit-insertarzima.component';
import { BitErrorInsertarZimaComponent } from './biterror-insertarzima.component';

@Component({
    selector: 'app-tarjetadebito-insertarzima',
    templateUrl: 'insertar-zima.html',
    styles: [],
    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule, ConfirmPopupModule, BitInsertarZimaComponent, BitErrorInsertarZimaComponent]
})
export class InsertarZimaComponent extends BaseComponent implements OnInit {

    @ViewChild('fileUp')
    private fileUp: FileUpload;
    ismantenimientoall: boolean = false;
    isSelectedReg: boolean = false;
    cmodarchivo: number = 5;
    ctipoarchivo: string = "INTD";

    constructor(public router: Router, public appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TvisOperacion', 'TVISOPERACIONDATOS', false);
        this.componentehijo = this;
        super.init();
    }

    ngOnInit(): void {
        this.consultar();
        this.mcampos.filetarjeta = {};
    }

    consultar(): void {
        this.encerarConsulta();
        this.crearDtoConsulta();
        super.consultar();
    }

    crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona');
        consulta.addSubquery('TgenTipoProducto', 'nombre', 'ncuentaproducto', 'i.pk.cmodulo = t.cmodulo and i.pk.cproducto = t.cproducto and i.pk.ctipoproducto = t.ctipoproducto');
        consulta.addSubquery('TvisOperacionDatos', 'cusuariocargar', 'cusuariocargar', 'i.pk = t.pk');
        consulta.addSubquery('TvisOperacionDatos', 'fcargaarchivo', 'fcargaarchivo', 'i.pk = t.pk');
        this.addConsulta(consulta);
        return consulta;
    }

    fijarFiltrosConsulta() {
        this.mfiltros.cproducto = 1;
        this.mfiltros.cmodulo = 5;
        this.mfiltrosesp.ctipoproducto = 'in (1, 2, 3)';
    }
    postQuery(resp) {
        super.postQueryEntityBean(resp);
    }

    validaGrabar(msg?: string): boolean {
        let isvalid: boolean = false;
        if (this.ismantenimientoall) {
            if (this.mcampos.filetarjeta) {
                isvalid = true;
            } else {
                super.mostrarMensajeError('Se necesita un archivo con extension: txt'.toUpperCase());
            }
        } else {
            if (this.isSelectedReg) {
                isvalid = true;
            } else {
                super.mostrarMensajeError('Se necesita seleccionar un dato especifico o cargar un archivo'.toUpperCase());
            }
        }
        return isvalid;
    }

    grabar(): void {
        this.lmantenimiento = [];

        if (!this.validaGrabar()) {
            return;
        }

        if (this.mcampos.filetarjeta) {
            this.rqMantenimiento.archivotarjeta = this.mcampos.filetarjeta;
        }
        this.rqMantenimiento.ismantall = this.ismantenimientoall;
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        mantenimiento.upd = [];
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }


    actualizar(): void {
        super.actualizar();
    }

    postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.limpiarFile();
        if (resp.cod === 'OK' && this.ismantenimientoall) {
            this.consultar();
        }
        this.ismantenimientoall = false;
        this.isSelectedReg = false;
    }

    limpiarFile() {
        this.mcampos.filetarjeta = {};
        this.fileUp.clear();
    }

    selectRegistroR(e: Event, registro: any): void {
        this.confirmationService.confirm({
            target: e.target,
            message: 'Estas seguro que quiere ingresar tarjeta débito?',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Si',
            rejectLabel: 'No',
            accept: () => {
                this.isSelectedReg = true;
                this.activarTarjetaDebito(registro);
            },
            reject: () => {
                this.isSelectedReg = false;
            }
        });
    }

    activarTarjetaDebito(reg) {
        super.selectRegistro(reg);
        this.actualizar();
        this.registro.mdatos.cusuariocargar = this.appService.dtoServicios.mradicacion.cusuario;
        this.registro.mdatos.fcargaarchivo = new Date().getTime();
        this.ismantenimientoall = false;
        this.rqMantenimiento.coperacionmant = reg.pk;
        this.grabar();
    }

    onSelectArchivoImagen(event) {
        // this.mostrarMensajeWarn('ARCHIVO DE CARGA -> EXTENSION:TXT - DELIMITADOR: ;');
        this.ismantenimientoall = true;
        const file = event.files[0];
        this.mcampos.filetarjeta.extension = file.name.substr(file.name.lastIndexOf('.') + 1);
        this.mcampos.filetarjeta.nombrearchivo = file.name;
        this.nombreArchivoGeneral = file.name;
        const fReader = new FileReader();
        fReader.addEventListener('loadend', this.actualizaArchivo);
        fReader.readAsDataURL(file);
    }

    actualizaArchivo = (event) => {
        this.mcampos.filetarjeta.contenido = event.srcElement.result.split('base64,')[1];
    }
}