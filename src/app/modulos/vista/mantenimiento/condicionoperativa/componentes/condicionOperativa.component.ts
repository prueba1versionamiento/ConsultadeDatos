import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-condicion-operativa',
    templateUrl: 'condicionOperativa.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent]
})
export class CondicionOperativaComponent extends BaseComponent implements OnInit {

    @ViewChild(LovOperVistaComponent, { static: true })
    private lovOperacionVista: LovOperVistaComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public lcondicionoperativaOriginales: SelectItem[] = [{ label: '...', value: null }];

    public lcconceptocondicionoperativa: SelectItem[] = [{ label: '...', value: null }];

    public lcondicionoperativa: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'CONDICION', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.consultarCatalogos();
    }

    actualizar() {
    }


    // Inicia CONSULTA *********************
    consultar() {
        this.rqConsulta.mdatos.CODIGOCONSULTA = 'CONDICIONOPERATIVA';
        this.rqConsulta.coperacion = this.mcampos.coperacion;
        super.consultar();
    }

    /**Se llama automaticamente luego de ejecutar una consulta.7 */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod == 'OK') {
            this.eliminarCondicionOperativaActual(resp.OPERACION);
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.mcampos.coperacion)) {
            this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
            return;
        }

        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
            return;
        }

        if (this.estaVacio(this.mcampos.condicionoperativa)) {
            this.mostrarMensajeError('CONDICION OPERATIVA REQUERIDA');
            return;
        }

        if (this.estaVacio(this.mcampos.conceptocondicionoperativa) && this.mcampos.condicionoperativa != 'NOR') {
            this.mostrarMensajeError('CONCEPTO REQUERIDO');
            return;
        }
        if (this.estaVacio(this.mcampos.comentario) && this.mcampos.condicionoperativa != 'NOR') {
            this.mostrarMensajeError('COMENTARIO REQUERIDO');
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        this.rqMantenimiento.cpersona = this.mcampos.cpersona;
        this.rqMantenimiento.condicionoperativa = this.mcampos.condicionoperativa;
        this.rqMantenimiento.concepto = this.mcampos.conceptocondicionoperativa;
        this.rqMantenimiento.operacioncomentario = this.mcampos.comentario;

        this.crearDtoMantenimiento();
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacion = resp.OPERACION.coperacionvista;
        this.mcampos.cpersona = resp.OPERACION.cpersona;
        this.mcampos.condicionoperativa = null;
        this.mcampos.conceptocondicionoperativa = null;
        this.mcampos.comentario = null;
        this.consultar();
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.lovOperacionVista.showDialogPersona();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cpersona = reg.registro.mcampos.cpersona;
        this.mcampos.condicionoperativa = null;
        this.mcampos.conceptocondicionoperativa = null;
        this.mcampos.comentario = null;
        this.consultar();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaCondicion = super.crearConsulta('TvisCondicionOperativa', 'Y', 't.nombre', null, null, null);
        consultaCondicion.cantidad = 10;
        this.addConsultaCatalogos('CONICIONOPERATIVA', consultaCondicion, this.lcondicionoperativaOriginales, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }

    consultarConcepto(): any {

        if (!this.estaVacio(this.mcampos.condicionoperativa)) {
            this.encerarConsultaCatalogos();

            let mfiltro = {
                pk_ccondicionoperativa: this.mcampos.condicionoperativa
            }

            const consultaConcepto = super.crearConsulta('TvisConceptoCondOper', 'Y', 't.nombre', mfiltro, null, null);
            consultaConcepto.cantidad = 10;
            this.addConsultaCatalogos('CONCEPTOCONDICIONOPER', consultaConcepto, this.lcconceptocondicionoperativa, this.llenarConcepto, 'pk', this.componentehijo);

            this.ejecutarConsultaCatalogos();
        }
    }

    public llenarConcepto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        while (pLista.length > 0) {
            pLista.pop();
        }
        for (const i in pListaResp) {
            if (pListaResp.hasOwnProperty(i)) {
                const reg = pListaResp[i];
                pLista.push({ label: reg.nombre, value: reg.pk.cconcepto });
            }
        }
    }


    eliminarCondicionOperativaActual(obj: any) {
        if (this.estaVacio(obj)) {
            return;
        }
        let { condicionoperativa } = obj;
        const lcondicion: SelectItem[] = [...this.lcondicionoperativaOriginales];
        this.lcondicionoperativa = lcondicion.filter(o => { return o.value != condicionoperativa })

    }


}
