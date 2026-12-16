import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-justificacion-atrasos',
    templateUrl: 'justificacionAtrasos.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, JasperModule],
})
export class JustificacionAtrasosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('lovpersona', { static: false })
    private lovPersonas: LovPersonasComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'DATOSATRASOS', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    crearNuevo() {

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

    consultar() {
        if (this.mcampos.cpersona != null) {
            this.rqConsulta.cpersona = this.mcampos.cpersona;
            this.rqConsulta.CODIGOCONSULTA = 'ATRASOFUNCIONARIOS';
            super.consultar();
        } else {
            this.mostrarMensajeError("LA PERSONA NO POSEE ATRASOS REGISTRADOS")
        }
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.timbres desc', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        if (this.mfiltrosigual.pk_cedula === undefined || this.mfiltrosigual.pk_cedula === null) {
            let date = new Date();
            let month = date.getMonth() + 1
            this.mfiltrosesp.fecha = `in ('${date.getDate()}/${(month < 10 ? '0' + month : month)}/${date.getFullYear()}')`;
            this.mfiltrosesp.estat = `not in(0) or estat is null`;
        } else {
            this.mfiltrosesp.fecha = null;
        }
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        if (resp.cod == "OK") {
            if (this.estaVacio(resp.DATOSATRASOS)) {
                this.mostrarMensajeWarn("LA PERSONA INGRESADA NO POSEE REGISTRO DE ATRASOS");
            }
            else {
                resp.DATOSATRASOS.forEach(elem => {
                    elem['esNotificado'] = (elem.estadoenvioemail == 0 || elem.estadoenvioemail == null) ? false : true;
                    elem['esJustificado'] = elem.estat == 0 ? false : true;
                })
            }
            this.lregistros = resp.DATOSATRASOS;
            this.lregistrosOriginales = resp.DATOSATRASOS;
        }
    }

    grabar(): void {
        this.actualizar();
        this.rqMantenimiento.cpersona = this.mcampos.cpersona;
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);

        let latrasosjustificados = [];
        for (let index = 0; index < this.lregistros.length; index++) {
            this.lregistros[index]['estat'] = this.lregistros[index]['esJustificado'] ? 1 : 0;
            const registro = JSON.stringify(this.lregistros[index]);
            const registroOriginay = JSON.stringify(this.lregistrosOriginales[index]);
            if (registro !== registroOriginay) {//verifico si hay cambios
                latrasosjustificados.push(this.lregistros[index]);
            }
        }

        this.rqMantenimiento.latrasos = latrasosjustificados;
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);

        if (resp.cod == 'OK') {
            this.consultar();
        }
    }

    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    fijarLovPersonaSelec(reg: any): void {
        if (!this.estaVacio(reg.registro)) {
            this.mfiltrosigual.pk_cedula = reg.registro.identificacion;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.consultar();
        }
    }

    // public autorizar() {
    //     this.confirmationService.confirm({
    //         message: 'Está seguro que desea autorizar?',
    //         header: 'Confirmación',
    //         accept: () => {
    //             this.registro.mdatos.aprueba = true;
    //             this.actualizar();
    //             this.grabar();
    //         }
    //     });
    // }

    // public negar() {
    //     this.confirmationService.confirm({
    //         message: 'Está seguro que desea negar?',
    //         header: 'Confirmación',
    //         accept: () => {
    //             this.registro.mdatos.aprueba = false;
    //             this.actualizar();
    //             this.grabar();
    //         }
    //     });
    // }
}
