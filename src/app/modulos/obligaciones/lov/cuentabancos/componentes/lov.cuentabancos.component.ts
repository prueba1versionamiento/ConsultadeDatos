import { Component, OnInit, Output, EventEmitter, ViewChild, HostListener, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { environment } from 'src/environments/environment';
import { LovBancosComponent } from '../../../../tesoreria/lov/bancos/componentes/lov.bancos.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-lov-cuenta-bancos',
  templateUrl: 'lov.cuentabancos.html',
  standalone: true,
  imports: [SharedModule, LovBancosComponent]
})
export class LovCuentaBancosComponent extends BaseComponent implements OnInit {

  @Output() eventoCuentaBanco = new EventEmitter();

  @ViewChild("lovbanco", { static: false })
  public lovbanco: LovBancosComponent;

  displayLov = false;

  constructor(router: Router, appService: AppService, public alertService: AlertService) {
    super(router, appService, 'TcajBancoCuentas', 'LOVBANCOCUENTAS', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.initLov();
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
  }

  consultar() {
    this.crearDtoConsulta();
    const consulta: Consulta = this.getConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'numerocuenta', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.setCantidad(15);
    consulta.addSubquery('TcajBanco', 'nombre', 'nbanco', 'i.pk=t.pk.cbanco');
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal = t.csucursal ');
    this.addConsulta(consulta);
    return consulta;
  }

  public getConsulta(): Consulta {
    const consulta = super.getConsulta(this.alias);
    return consulta;
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  grabar(): void {
    super.grabar();
  }

  public postCommit(resp: any) {
    this.consultar();
  }

  public seleccionaRegistro(evento) {
    this.eventoCuentaBanco.emit({ registro: evento.data });
    // para oculatar el dialogo.
    this.displayLov = false;
  }

  showDialog() {
    this.displayLov = true;
  }

  public ejecutarCons(event) {
    this.consultar();
  }

  encerarFiltros() {
    this.mfiltros.pk = null;
    this.mfiltros.nombre = null;
    this.lregistros = [];
  }

  mostrarLovBancos(): void {
    this.lovbanco.showDialog();
  }

  fijarLovBancos(reg: any): void {

    if (reg.registro !== undefined) {
      this.mfiltros.pk_cbanco = reg.registro.pk;
      this.mcampos.nbanco = reg.registro.nombre;
      this.showDialog();
      this.consultar();
    }
  }

  // evento teclas f7 f8 f9
  @HostListener('window:keyup', ['$event'])
  eventoTecla(e: KeyboardEvent) {
    let k = null;
    if (e.which) {
      k = e.which;
    } else if (e.keyCode) {
      k = e.keyCode;
    }
    // F7
    if (k === 118) {
      this.consultar();
      return false;
    }
    // F8
    if (k === 119) {
      this.consultarAnterior({ baseurl: environment.ZIMA_CORE_API });
      return false;
    }
    // F9
    if (k === 120) {
      this.consultarSiguiente({ baseurl: environment.ZIMA_CORE_API });
      return false;
    }
  }
}
