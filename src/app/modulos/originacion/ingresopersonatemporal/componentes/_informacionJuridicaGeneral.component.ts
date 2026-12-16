import { Component, OnInit, AfterViewInit, ViewChild, Input } from "@angular/core";
import { NgForm } from "@angular/forms";
import { Router } from "@angular/router";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { SharedModule } from "@cima/util/shared/shared.module";
import { SelectItem } from "primeng/api";

@Component({
    selector: 'app-informacion-juridica-general',
    templateUrl: '_informacionJuridicaGeneral.html',
    standalone: true,
    imports: [SharedModule]
})
export class InformacionJuridicaGeneralComponent extends BaseComponent implements OnInit {

    @ViewChild('formularioUsuario', { static: true }) form: NgForm;

    @Input()
    readonly: boolean | "all" = false;

    public ltipoidentificacionjuridica: SelectItem[] = [{ label: '...', value: null }];
    public lgenero: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ToPersonaJuridicaTmp', 'PERSONATMP', true);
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
        this.registro.email = null;
        this.registro.identificacion = null;
        this.registro.celular = null;
        this.registro.nombrecomercial = null;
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