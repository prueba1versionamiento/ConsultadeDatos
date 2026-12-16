import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { PersonaCustodioComponent } from '../submodulos/personaCustodio.component';
import { LovDocumentoTransferenciaComponent } from '../../../lov/lovdocumentotransferencia/componentes/lov.documentoTransferencia.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-reasignacion-usuario',
  templateUrl: 'reasignacionUsuario.html',
  standalone: true,
  imports: [SharedModule, LovDocumentoTransferenciaComponent, LovUsuariosComponent, PersonaCustodioComponent],
})
export class ReasignacionUsuarioComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(PersonaCustodioComponent, { static: true })
  public personaCustodioComponente: PersonaCustodioComponent;

  @ViewChild(LovDocumentoTransferenciaComponent, { static: true })
  public lovdocumentoTransaccion: LovDocumentoTransferenciaComponent;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild('tablaDocReasignados', { static: true }) tablaReasignados: ElementRef;
  @ViewChild('lovTransferencias', { static: true }) divLovTransferencias: ElementRef;
  @ViewChild('fechas', { static: true }) divFechas: ElementRef;

  public totalmonto = 0.00;

  public usuario: any = {};

  public esContrato: boolean = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcusTransferenciaDetalle', 'LTRANSFDETALLE', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.lovdocumentoTransaccion.mostrarSucursal = false;
  }

  ngAfterViewInit() {
    // POR REQUERIMIENTO DE TAREA 22618 SE INAHABILITA LA EJECUCION AUTOMATICA
    // if (this.mod === 43 && this.tran === 22) {
    //   this.mcampos.cusuariodestino = this.appService.dtoServicios.mradicacion.cusuario;
    //   this.mcampos.npersonadestino = this.appService.dtoServicios.mradicacion.np;
    //   this.tablaReasignados.nativeElement.style.display = 'none';
    //   this.divLovTransferencias.nativeElement.style.display = 'none';
    //   this.divFechas.nativeElement.style.display = 'flex';
    // }
  }

  crearNuevo() {
    super.crearNuevo();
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

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk.fingreso', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TcusTipoDocumento', 'nombre', 'ndocumento', 'i.pk=t.pk.ctipodocumento');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona=t.cpersona');
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal=t.csucursal');
    consulta.addSubquery('TperPersonaDetalle', 'csocio', 'csocio', 'i.pk.cpersona=t.cpersona');
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona=t.cpersona');
    consulta.addSubquery('TtcrOperacion', 'numerocuenta', 'numerocuentacontrato', 'i.pk = t.pk.coperacion');

    if (this.mod === 43 && this.tran === 22) {
      consulta.addSubquery('TcarOperacion', 'montooriginal', 'montooriginal', 'i.pk=t.pk.coperacion');
      consulta.addSubquery('TgarOperacionAvaluo', 'valoravaluo', 'montooriginalgarantia', 'i.pk = t.pk.coperacion');
      consulta.addSubquery('TtcrOperacion', 'cupoautorizado', 'montocontrato', 'i.pk=t.pk.coperacion');

    }

    consulta.cantidad = 5000;
    this.addConsultaPorAlias(this.alias, consulta);

    const conUsuarioDestino = this.personaCustodioComponente.crearDtoConsulta();
    this.addConsultaPorAlias(this.personaCustodioComponente.alias, conUsuarioDestino);

  }

  private fijarFiltrosConsulta() {

  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.personaCustodioComponente.postQuery(resp);

    if (this.mod === 43 && this.tran === 22) {
      this.sumarMontos(this.lregistros);
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    // if (this.mod + '-' + this.tran !== '43-22') {
    if (this.estaVacio(this.mcampos.fingreso) || this.estaVacio(this.mcampos.cusuarioorigen) || this.estaVacio(this.mcampos.secuencia)) {
      return this.mostrarMensajeError('SELECCIONAR TRANSFERENCIA');
    }
    // }

    if (this.tran === 63 && this.mod === 7) {
      if (this.mcampos.cusuariodestino == this.personaCustodioComponente.registro.cusuario) {
        return this.mostrarMensajeError('EL NUEVO USUARIO NO PUEDE SER EL MISMO QUE EL USUARIO ANTERIOR');
      }
    } else {
      if (this.estaVacio(this.usuario.cusuario)) {
        return this.mostrarMensajeError('OBLIGATORIO SELECCIONAR EL USUARIO DE REASIGNACIÓN');
      }
      if (this.mcampos.cusuariodestino == this.usuario.cusuario) {
        return this.mostrarMensajeError('EL NUEVO USUARIO NO PUEDE SER EL MISMO QUE EL USUARIO ANTERIOR');
      }
    }

    this.lmantenimiento = []; // Encerar Mantenimiento

    this.rqMantenimiento.fingreso = this.mcampos.fingreso;
    this.rqMantenimiento.cusuarioorigen = this.mcampos.cusuarioorigen;
    this.rqMantenimiento.secuencia = this.mcampos.secuencia;

    this.rqMantenimiento.cusuariodestino = (this.tran === 63 && this.mod === 7) ? this.personaCustodioComponente.registro.cusuario : this.usuario.cusuario;
    // if (this.tran === 22 && this.mod === 43) {
    //   if (this.validarFecha()) {
    //     this.rqMantenimiento.finicio = this.fechaToInteger(this.mcampos.finicio);
    //     this.rqMantenimiento.ffin = this.fechaToInteger(this.mcampos.ffin);
    //   } else {
    //     return;
    //   }
    // }
    // super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));
    super.grabar({ multiplecommit: false });
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  validarFecha(): boolean {
    if (this.estaVacio(this.mcampos.finicio) || this.estaVacio(this.mcampos.ffin)) {
      this.mostrarMensajeError('OBLIGATORIO SELECCIONAR FECHA DE INICIO Y FECHA FIN');
      return false;
    }

    let finicioInt = this.fechaToInteger(this.mcampos.finicio);
    let ffinInt = this.fechaToInteger(this.mcampos.ffin);

    if (finicioInt > ffinInt) {
      this.mostrarMensajeError('LA FECHA DE INICIO NO DEBE SER DESPUÉS DE LA FECHA FIN')
      return false;
    }
    let valorDiferencia = ffinInt - finicioInt;
    if (valorDiferencia > 10000) {
      this.mostrarMensajeError('EL RANGO MÁXIMO DE FECHAS PARA REASIGNACIÓN ES DE UN AÑO');
      return false;
    }
    return true;
  }

  /**Muestra lov de Documento Transferencia */
  mostrarLovDocumentoTransferencia(): void {
    if (this.tran === 22 && this.mod === 43) {
      this.lovdocumentoTransaccion.mfiltros.estatus = 'P';
      this.lovdocumentoTransaccion.mfiltros.cusuariodestino = this.appService.dtoServicios.mradicacion.cusuario;
      this.lovdocumentoTransaccion.mfiltrosesp.pk_secuencia = `
      in (select trs.pk.secuencia 
          from TcusTransferenciaDetalle trs
          inner join TcusDocumento d on trs.pk.coperacion = d.pk.cdocumento and trs.pk.ctipodocumento = d.pk.ctipodocumento
          where trs.pk.cusuarioorigen = t.pk.cusuarioorigen 
            and trs.pk.fingreso = t.pk.fingreso
            and trs.pk.secuencia = t.pk.secuencia
            and d.cestatus IN ('RDS', 'REC', 'RDU', 'DNU', 'DNS', 'DNO')
              and (
                  d.cusuariocustodiorecepta = t.cusuariodestino 
                  or d.cusuariofuncrecepta = t.cusuariodestino 
                  or d.cusuariorecepta = t.cusuariodestino 
              )
      )`;
    } else {
      this.lovdocumentoTransaccion.mfiltros.estatus = 'I';
      this.lovdocumentoTransaccion.mfiltros.pk_cusuarioorigen = this.appService.dtoServicios.mradicacion.cusuario;
    }
    this.lovdocumentoTransaccion.showDialog();
  }

  /**Retorno de lov Documento Transferencia. */
  fijarLovDocumentoTransferenciaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltrosigual.pk_fingreso = reg.registro.fingreso;
      this.mfiltrosigual.pk_cusuarioorigen = reg.registro.cusuarioorigen;
      this.mfiltrosigual.pk_secuencia = reg.registro.secuencia;
      this.mcampos = { ...reg.registro };

      const tipoDoc = this.lovdocumentoTransaccion.mcampos.ctipodocumento;
      this.esContrato = !this.estaVacio(tipoDoc) && tipoDoc === 'CN';

      this.consultar();
    }
  }

  /**Muestra lov de usuarios */
  mostrarLovUsuarios(): void {
    this.lovUsuarios.mfiltrosigual.estatuscusuariocdetalle = 'ACT';
    this.lovUsuarios.showDialog();
  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.usuario = { ...reg.registro.mdatos };
    }
  }

  sumarMontos(lregistros) {
    this.totalmonto = 0.00;
    for (let reg of lregistros) {
      if (this.esContrato) {
        this.totalmonto += reg.mdatos.montocontrato;
      } else {
        this.totalmonto += (reg.mdatos.montooriginal === null || reg.mdatos.montooriginal === undefined) ? reg.mdatos.montooriginalgarantia : reg.mdatos.montooriginal;
      }
    }
  }
}
