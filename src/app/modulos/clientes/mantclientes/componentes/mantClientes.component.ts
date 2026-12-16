import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { ClienteJuridicoComponent } from '../../clientejuridico/componentes/clienteJuridico.component';
import { ClienteNaturalComponent } from '../../clientenatural/componentes/clienteNatural.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-clientes',
  templateUrl: 'mantClientes.html',
  standalone: true,
  imports: [SharedModule, ClienteNaturalComponent, ClienteJuridicoComponent, JasperModule, LovPersonasComponent]
})
export class MantClientesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(ClienteNaturalComponent, { static: false })
  public cliNatural: ClienteNaturalComponent;

  @ViewChild(ClienteJuridicoComponent, { static: false })
  public cliJuridico: ClienteJuridicoComponent;

  @ViewChild('reporte', { static: false })
  public jasper: JasperComponent;

  @ViewChild(LovPersonasComponent, { static: false })
  private readonly lovPersonas: LovPersonasComponent;

  public ltipopersona: SelectItem[] = [{ label: '...', value: null }];

  public ltipoidentificacion: SelectItem[] = [{ label: '...', value: null }];

  public lacciones = [];

  mostrarComponenteNatural = false;

  mostrarComponenteJuridica = false;

  mostrarDialogoNatural = false;

  mostrarDialogoJuridica = false;

  esJuridica = false;

  constructor(router: Router, appService: AppService, public alertService: AlertService, private confirmationService: ConfirmationService) {
    super(router, appService, 'TperPersonaDetalle', 'CLIENTES', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultar();

    this.llenarTipoIdentificacion();
    this.llenarTipoPersona();

    this.lacciones.push({ id: 1, label: 'Anular Factura', icon: 'pi-fw fa fa-window-close', class: '', metodo: 'anularFactura' });
  }

  ngAfterViewInit() {
  }

  crearNuevo() {

  }

  crearCliente(pesJuridica) {
    this.esJuridica = pesJuridica;

    if (this.esJuridica) {
      this.mostrarComponenteJuridica = true;
      setTimeout(() => {
        this.mostrarDialogoJuridica = true;
        setTimeout(() => {
          this.limpiarMensajes();
        }, 10);
      }, 0);
    } else {
      this.mostrarComponenteNatural = true;
      setTimeout(() => {
        this.mostrarDialogoNatural = true;
        setTimeout(() => {
          this.limpiarMensajes();
        }, 10);
      }, 0);
    }
  }

  actualizar() {
    if (this.esJuridica) {
      this.cliJuridico.grabar();
    } else {
      this.cliNatural.grabar();
    }
  }

  eliminar() {
    //
  }


  cancelar() {
    super.cancelar();

    this.mostrarDialogoNatural = false;
    this.mostrarDialogoJuridica = false;
  }

  public selectRegistro(reg: any) {
    super.selectRegistro(reg);

    if (this.estaVacio(this.registro.mdatos.tipodepersona)) {
      this.mostrarMensajeError('NO TIENE TIPO DE PERSONA ASIGNADA');
      return;
    }

    this.esJuridica = this.registro.mdatos.tipodepersona == 'J' ? true : (this.registro.mdatos.tipodepersona == 'N' ? false : null);

    if (this.esJuridica) {
      this.mostrarComponenteJuridica = true;
      setTimeout(() => {
        this.mostrarDialogoJuridica = true;
        this.cliJuridico.mcampos.cpersona = reg.pk.cpersona;
        this.cliJuridico.mcampos.npersona = reg.mdatos.ncliente;
        this.cliJuridico.consultar();
      }, 0);
    } else {
      this.mostrarComponenteNatural = true;
      setTimeout(() => {
        this.mostrarDialogoNatural = true;
        this.cliNatural.mcampos.cpersona = reg.pk.cpersona;
        this.cliNatural.mcampos.npersona = reg.mdatos.ncliente;
        this.cliNatural.consultar();
      }, 0);
    }
  }

  obtenerAcciones(reg) {
    let laccionesitem = [];
    for (const item of this.lacciones) {
      if (item.id == 1 && reg.cestatus != 'ING') {
        continue;
      }
      laccionesitem.push(item);

      return laccionesitem;
    }
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    this.validaFiltroConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'escliente, t.tipoidentificacdetalle, t.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'ncliente', 'i.pk.cpersona = t.pk.cpersona and i.pk.ccompania = t.pk.ccompania');
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona = t.pk.cpersona and i.pk.ccompania = t.pk.ccompania');
    consulta.addSubquery('TperPersonaDetalle', 'tipoidentificacdetalle', 'tipoidentificacdetalle', 'i.pk.cpersona = t.pk.cpersona and i.pk.ccompania = t.pk.ccompania');
    consulta.addSubquery('TperPersonaDetalle', 'tipodepersona', 'tipodepersona', 'i.pk.cpersona = t.pk.cpersona and i.pk.ccompania = t.pk.ccompania');
    consulta.addSubquery('TtrbContribuyente', 'escliente', 'escliente', 'i.pk.cpersona = t.pk.cpersona and i.pk.ccompania = t.pk.ccompania');
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ntipoidentificacion', 'i.pk.ccatalogo = t.tipoidentificaccatalogo and i.pk.cdetalle = t.tipoidentificacdetalle');

    consulta.cantidad = 15;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

  }

  grabar(): void {
    // 
  }

  public postCommit(resp: any) {
    //
  }

  limpiarFiltroProveedor() {
    delete this.mcampos.ncliente;
    delete this.mfiltrosigual.cpersonacliente;
    this.consultar();
  }

  cerrarDialogoNatural() {
    this.mostrarComponenteNatural = false;
    if (this.cliNatural.grabo && (!this.estaVacio(this.mfiltrosigual.identificacion) || !this.estaVacio(this.mfiltros.nombre))) {
      this.consultar();
    }
  }

  cerrarDialogoSociedad() {
    this.mostrarComponenteJuridica = false;
    if (this.cliJuridico.grabo && (!this.estaVacio(this.mfiltrosigual.identificacion) || !this.estaVacio(this.mfiltros.nombre))) {
      this.consultar();
    }
  }

  llenarTipoIdentificacion() {
    this.ltipoidentificacion = [];
    this.ltipoidentificacion.push({ label: '...', value: null });
    this.ltipoidentificacion.push({ label: 'CÉDULA', value: 'C' });
    this.ltipoidentificacion.push({ label: 'PASAPORTE', value: 'E' });
    // this.ltipoidentificacion.push({ label: 'REFUGIADO', value: 'F' });
    this.ltipoidentificacion.push({ label: 'RUC', value: 'R' });
  }

  llenarTipoPersona() {
    this.ltipopersona = [];
    this.ltipopersona.push({ label: 'NATURAL', value: 'N' });
    this.ltipopersona.push({ label: 'SOCIEDAD', value: 'J' });
  }

  validaFiltroConsulta() {
    if (this.estaVacio(this.mfiltrosigual.pk_cpersona)
      && this.estaVacio(this.mfiltrosigual.tipodepersona)
      && this.estaVacio(this.mfiltrosigual.tipoidentificacdetalle)
      && this.estaVacio(this.mfiltrosigual.identificacion)
      && this.estaVacio(this.mfiltros.nombre)) {
      this.mfiltrosesp = {
        "t.pk.cpersona": 'in (select tr.pk.cpersona from TtrbContribuyente tr where tr.activo = 1 and  tr.escliente = 1)'
      }
    } else {
      this.mfiltrosesp = null;
    }
  }

  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltrosigual.identificacion = reg.registro.identificacion;
      this.consultar();
    }
  }

  limpiarFiltroPersonas() {
    delete this.mfiltrosigual.identificacion;
    this.consultar();
  }
}
