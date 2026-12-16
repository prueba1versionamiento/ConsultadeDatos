import { Component, OnInit, AfterViewInit, ViewChild, Input } from "@angular/core";
import { NgForm } from "@angular/forms";
import { Router } from "@angular/router";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { SelectItem } from "primeng/api";
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from "primeng/fileupload";
import { TooltipModule } from "primeng/tooltip";

@Component({
    selector: 'app-informacion-general',
    templateUrl: '_informacionGeneral.html',
    standalone: true,
    imports: [SharedModule, FileUploadModule, TooltipModule],

})
export class InformacionGeneralComponent extends BaseComponent implements OnInit {

    @ViewChild('formularioUsuario', { static: true }) form: NgForm;

    @Input()
    readonly: boolean | "all" = false;

    public ltipoidentificacion: SelectItem[] = [{ label: '...', value: null }];
    public lgenero: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ToPersonaTmp', 'PERSONATMP', true);
    }

    ngOnInit(): void {
        this.componentehijo = this;
        super.init();
    }

    crearNuevo() {
        super.crearNuevo();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    public resetDatos() {
        this.registro.apellidopaterno = null;
        this.registro.apellidomaterno = null;
        this.registro.primernombre = null;
        this.registro.segundonombre = null;
        this.registro.email = null;
        this.registro.identificacion = null;
        this.registro.celular = null;
        this.registro.genero = null;
        this.registro.observaciones = null;
        this.registro.fnacimiento = null;
    }

    public crearDtoMantenimiento() {
        this.lregistros = [];
        this.actualizar();
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        const mantenimiento = super.getMantenimiento(1);
        return mantenimiento;
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        this.addConsulta(consulta);
        return consulta;
    }

    postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
}