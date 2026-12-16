import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { ConfirmationService } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
@Component({
    selector: 'app-entregar-boletos',
    templateUrl: 'entregarBoletos.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, DocsTransaccionModule],
})
export class EntregarBoletosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    public listasnegras: any = [];

    public totalActualiza: any;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService) {
        super(router, appService, 'TvisSorteoBoleto', 'ENTREGARBOLETOS', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros, this.route);
    }

    ngAfterViewInit() {
        this.route['queryParams'].subscribe((p: any) => {
            if (!this.esTabActual()) {
                return;
            }
            if (!this.estaVacio(p.cpersona)) {
                this.mcampos.cpersona = p.cpersona;
                this.mcampos.npersona = p.npersona;
                this.consultar();
            }
        });
        this.consultarCatalogos();
    }

    selectRegistro(registroaux: any) {

        this.registro = registroaux;
        this.registro.actualizar = true;
        this.registro.entregado = !this.registro.entregado;
        if (this.registro.entregado) {
            this.registro.fmodificacion = new Date().getTime();
            this.registro.fentrega = new Date().getTime();
            this.registro.cusuariomod = this.appService.dtoServicios.mradicacion.cusuario;
            this.registro.cusuarioent = this.appService.dtoServicios.mradicacion.cusuario;
        } else {
            this.registro.fmodificacion = null;
            this.registro.cusuariomod = null;
        }

        super.selectRegistro(registroaux);
        this.actualizar();
    }

    crearNuevo() {
        // No existe para el padre
    }

    actualizar() {
        // No existe para el padre
        super.actualizar();
    }

    eliminar() {
        // No existe para el padre
    }

    cancelar() {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return;
        }

        this.crearDtoConsulta();
        this.validaFiltros = false;
        super.consultar();
    }

    consultarAnterior() {
    }

    consultarSiguiente() {
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();

        this.mfiltrosesp = {
            "t.pk.cpersona =": this.mcampos.cpersona,
            "t.entregado=": false
        }
        const consulta = super.crearConsulta(this.entityBean, 'Y', '', null, this.mfiltrosesp);
        consulta.cantidad = 200;
        this.addConsulta(consulta);

        return consulta;
    }

    private fijarFiltrosConsulta() {

    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.limpiarMensajes();
        this.lmantenimiento = []; // Encerar Mantenimiento

        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        let cont = 0;

        this.lregistros.forEach(item => {
            if (item.entregado) {
                cont++;
            }
        });

        if (cont > 0) {
            return true;
        } else {
            this.mostrarMensajeError("NO EXISTE REGISTROS SELECCIONADOS");
            return false;
        }
    }

    public postCommit(resp: any) {
        this.consultar();
    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        //this.lovPersonas.mfiltros.tipodepersona = 'N';
        if (this.tran === 6) {
            this.lovPersonas.mfiltrosesp.csocio = 'is not null';
        }
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.identificacion = reg.registro.identificacion;
            this.mcampos.npersona = reg.registro.nombre;

            this.consultar();
        }
    }

    actualizarPatrimonio(event: any) {
        this.totalActualiza = event;
    }
    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const conCodCom = super.crearConsulta('TvisSorteoBoleto', 'Y', 't.comentario', {}, {});
        conCodCom.cantidad = 200;

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        // this.componentedocs.valoridrelacionado = this.registro.pk.cpersona;
        if (!this.estaVacio(this.componentedocs)) {
            this.componentedocs.consultarDocumentos();
        }
    }
}
