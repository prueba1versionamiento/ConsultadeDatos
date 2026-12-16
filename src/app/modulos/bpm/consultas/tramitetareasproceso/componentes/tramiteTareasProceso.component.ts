import { environment } from 'src/environments/environment';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovBpmProcesosComponent } from '@cima/modulos/bpm/lov/bpmprocesos/componentes/lov.bpmProcesos.component';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-tramite-tareas-proceso',
    templateUrl: 'tramiteTareasProceso.html',
    standalone: true,
    imports: [SharedModule, LovModulosComponent]
})
export class TramiteTareasProcesoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovBpmProcesosComponent, { static: false })
    lovProcesos: LovBpmProcesosComponent;

    @ViewChild(LovModulosComponent, { static: false })
    private lovModulo: LovModulosComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;



    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'TBPMTRAMITETAREA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros, this.route);
        //this.mfiltros.cusuario = null;
    }

    ngAfterViewInit() {
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        if (this.estaVacio(this.mfiltros.cmodulo)) {
            this.mostrarMensajeError('MODULO REQUERIDO');
            return;
        }

        this.rqConsulta.mdatos.cModulo = this.mfiltros.cmodulo;
        // this.rqConsulta.mdatos.cusuariotareas = this.mfiltros.cusuario;
        this.rqConsulta.mdatos.CODIGOCONSULTA = 'TRAMITETAREASPROCESO';

        super.consultar({ baseurl: environment.ZIMA_TRAMITES_API });
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    mostrarLovModulo(): void {
        this.lovModulo.isBpm = true;
        this.lovModulo.showDialog();
        if (!this.lovModulo.consulto) {
            this.lovModulo.consultar();
        }
    }

    fijarLovModuloSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cmodulo = reg.registro.pk;
            this.mcampos.nmodulo = reg.registro.nombre;

            this.mcampos.ncategoria = null;
            this.mfiltros.ccategoria = null;
            this.mcampos.nproducto = null;
            this.mfiltros.cproducto = null;
            this.mcampos.ntipoproducto = null;
            this.mfiltros.ctipoproducto = null;
        }
    }

    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }

    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }
    }



}
