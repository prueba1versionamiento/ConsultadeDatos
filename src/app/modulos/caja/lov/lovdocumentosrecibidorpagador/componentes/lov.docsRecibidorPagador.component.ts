import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-lov-docs-recibidorpagador',
    templateUrl: 'lov.docsRecibidorPagador.html',
    standalone: true,
    imports: [SharedModule, LovUsuariosComponent],
})
export class LovDocsRecibidorPagadorComponent extends BaseComponent implements OnInit {

    showDialogPersona() {
        throw new Error('Method not implemented.');
    }

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @Output() eventoDocs = new EventEmitter();

    public displayLov = false;
    public mostrardatos = true;
    public codigo: any;
    public secuenciaParam: any;
    public rolesUsuario: any;
    public mostrarCampoSucursal: boolean;
    public usuariosSucursal: any;

    constructor(router: Router, appService: AppService, public alertService: AlertService) {
        super(router, appService, 'TdocTipoRegistro', 'LOVDOCSRECIBIDORPAGADOR', false);
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = '0';
        this.rolesUsuario = this.appService.dtoServicios.mradicacion['roles'];
        this.crearDtoConsulta();
        super.consultar();
    }

    consultar() {
        this.rqConsulta.CODIGOCONSULTA = 'LOVDOCUMENTOSRECIBIDORPAGADOR';
        this.rqConsulta.codUsuario = this.mcampos.cusuario;
        this.rqConsulta.codSecuencia = this.secuenciaParam;
        this.rqConsulta.fInicio = this.fechaToString(this.mfiltros.finicio);
        this.rqConsulta.fFin = this.fechaToString(this.mfiltros.ffin);
        super.consultar();
    }

    /**Muestra lov de usuarios */
    mostrarLovUsuarios(): void {
        this.lovUsuarios.mostrarSucursal = this.mostrarCampoSucursal;
        this.lovUsuarios.mfiltrosigual.csucursal = this.usuariosSucursal;
        this.lovUsuarios.consultar();
        this.lovUsuarios.showDialog();
    }

    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }

        this.mfiltros.cpersona = this.mcampos.cusuario;

        if (this.estaVacio(this.secuenciaParam)) {
            this.mostrarMensajeError('SELECCIONAR EL REPORTE A CONSULTAR');
            return;
        }
        if (this.estaVacio(this.mfiltros.ffin) || this.estaVacio(this.mfiltros.finicio)) {
            this.mostrarMensajeError('SELECCIONAR FECHA DE CONSULTA');
            return;
        }
        if (this.estaVacio(this.mcampos.cusuario) || this.estaVacio(this.mfiltros.cpersona)) {
            this.mostrarMensajeError('SELECCIONAR UN USUARIO');
            return;
        }

        this.consultar();
        this.showDialog();
    }

    public crearDtoConsulta(): Consulta {
        const mFiltroRolConsulta = { 't.pk.codigo =': "'ROLSUCURSALTODOS'" };
        const consulta = super.crearConsulta('TgenParametros', 'N', 't.pk', null, mFiltroRolConsulta);
        this.addConsultaPorAlias('ROLMOSTRARSUCURSAL', consulta);
        this.addConsulta(consulta);
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.lregistros = resp.LOVDOCUMENTOSRECIBIDORPAGADOR;
        this.obtenerRoles(resp);
    }

    public seleccionaRegistro(evento) {
        const registro = evento.data;
        registro.mcampos = this.mcampos;
        this.codigo = registro.codigo;
        this.eventoDocs.emit({ registro });
        // para ocultar el dialogo.
        this.displayLov = false;

        // mensajes de alerta.
        if (!this.estaVacio(evento.data.alertacliente)) {
            this.alertService.mostrarAlerta(this.construirComentarios(evento.data.alertacliente), true);
        }
    }

    construirComentarios(lcomentarios) {
        let mensaje = '';
        if (this.estaVacio(lcomentarios)) {
            return mensaje;
        }

        for (const msg of lcomentarios) {
            mensaje = mensaje + '<div class="card">' + msg + '</div>';
        }

        return mensaje;
    }

    showDialog() {
        this.displayLov = true;
    }

    obtenerRoles(resp: any) {
        if (resp.ROLMOSTRARSUCURSAL != null && resp.ROLMOSTRARSUCURSAL != undefined) {
            let roles = resp.ROLMOSTRARSUCURSAL.texto != null ? resp.ROLMOSTRARSUCURSAL.texto : "";
            let listaRoles = roles.split(",");
            listaRoles.forEach(rol => {
                if (rol == this.appService.crol) {
                    this.mostrarCampoSucursal = true;
                } else {
                    this.mostrarCampoSucursal = false;
                    this.usuariosSucursal = this.appService.dtoServicios.mradicacion['cs'];
                }
            });
        }
    }

}
