import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { Archivo, BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { FileUpload, FileUploadModule } from 'primeng/fileupload';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PasswordModule } from 'primeng/password';

@Component({
    selector: 'app-firma-electronica',
    templateUrl: 'firmaElectronica.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, FileUploadModule, PasswordModule, FormsModule]
})
export class FirmaElectronicaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild('fileuploadfirma', { static: false })
    private fileuploadfirma: FileUpload;

    public ltipofirma: SelectItem[] = [{ label: '...', value: null }];

    public archivoFirma: Archivo;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtrbFirmaElectronica', 'TTRBFIRMAELECTRONICA', true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
        this.inicializarArchivos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.cproveedorfirmaccat = 9392;
        this.registro.pk = this.appService.dtoServicios.mradicacion.ccompania;
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona ');
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        this.inicializarArchivos();
    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = [];

        this.marchivosng['carchivoFirma'] = this.archivoFirma;

        super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));
        super.grabar();
    }

    validaGrabar() {
        return super.validaGrabar();
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        // const mfiltrosTipoFirma: any = { pk_ccatalogo: 9392 };
        const consultaTiposFirma = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9392, activo: true });
        consultaTiposFirma.cantidad = 20;
        this.addConsultaCatalogos('TIPOFIRMA', consultaTiposFirma, this.ltipofirma, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cpersona = reg.registro.cpersona;
            this.registro.mdatos.npersona = reg.registro.nombre;
        }
    }

    inicializarArchivos() {
        this.archivoFirma = this.crearNuevoArchivo();
        this.archivoFirma.codigo = this.registro.carchivofirma;
    }

    onSelectArchivoFirma(event) {
        const file = event.files[0];
        this.archivoFirma.nombre = file.name;
        this.archivoFirma.extension = file.name.substr(file.name.lastIndexOf('.') + 1);
        this.archivoFirma.tamanio = file.size / 1024; // bytes/1024

        const fReader = new FileReader();
        fReader.addEventListener('loadend', this.actualizaArchivoFirma);
        fReader.readAsDataURL(file);
    }

    actualizaArchivoFirma = (event) => {
        this.archivoFirma.archivobytes = event.srcElement.result.split('base64,')[1];
        this.fileuploadfirma.clear();
    }
}
